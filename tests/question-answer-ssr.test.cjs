// SSR migration contract for /question_answer/[id] (Phase 4, Step 4).
//
// Contract under test:
//   1. components/seo/questionAnswerSsr.cjs (pure helpers, unit-tested):
//      a. SWR key builders are byte-identical to the client useSWR keys.
//      b. Shape validators: a fulfilled HTTP 200 body is only accepted when
//         its structure matches what the page renders (never fabricated).
//      c. buildSsrFallback seeds verbatim bodies under the exact keys only.
//      d. SEO builder: locale-aware title from other_contents (origin
//         fallback), single string; description sanitized (tags, entities,
//         whitespace) and truncated to <= 160 chars, answer-then-title
//         fallback; canonical per locale (fa unprefixed).
//      e. buildQuestionAnswerServerProps: two-wave fetch strategy
//         (question+answers parallel, similar after question validation),
//         notFound for unknown/non-numeric ids, 502 for question API
//         failure or unexpected shape, optional-endpoint failures omit only
//         their own key, no `lang` param on the detail call, translations
//         outside the API guard (a bad locale file fails visibly).
//   2. The compiled page module (run `next build` before running this file):
//      exports getServerSideProps (not getStaticProps), and the end-to-end
//      GSSP works through the real fetchPublicApi with a mocked fetch.

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("os");
const path = require("path");

const ROOT = path.join(__dirname, "..");
process.env.NEXT_PUBLIC_API_BASE_URL = "https://api.example.test";

// ---------------------------------------------------------------------------
// Fixtures (shape matches the live API, verified 2026-11-26)
// ---------------------------------------------------------------------------

function questionBody() {
  return {
    status: true,
    message: "ok",
    data: {
      total_count: 1,
      result: [
        {
          id: 282366,
          lang: "fa",
          title: "عنوان اصلی سوال",
          content: "متن سوال",
          view_count: 7,
          answer_count: 1,
          tags: [{ id: 1, name: "مهدویت" }],
          categories: [{ id: 9, name: "عقاید" }],
          created_at: "2024-01-01T10:00:00Z",
          is_user_liked: false,
          is_user_saved: false,
          other_contents: [
            {
              id: 101,
              question_id: 282366,
              text: "عنوان اصلی سوال",
              lang__name: "fa",
              is_origin: true,
              summary: "",
            },
            {
              id: 102,
              question_id: 282366,
              text: "ما هي آثار الاعتقاد بالمهدوية؟",
              lang__name: "ar",
              is_origin: false,
              summary: "",
            },
            {
              id: 103,
              question_id: 282366,
              text: "What are the effects of believing in the Mahdi?",
              lang__name: "en",
              is_origin: false,
              summary: "",
            },
          ],
        },
      ],
    },
  };
}

function answersBody() {
  return {
    status: true,
    message: "ok",
    data: [
      {
        id: 282263,
        user: "u1",
        lang: "fa",
        content: "این <b>پاسخ</b> تستی است &amp; ادامه آن",
        source: "منبع تستی",
        source_link: "example.com/page",
        source_type: "site",
        created_at: "2024-02-02T10:00:00Z",
        is_user_liked: false,
        is_user_saved: false,
      },
    ],
  };
}

function similarBody() {
  const items = [];
  for (let i = 1; i <= 10; i++) {
    items.push({
      id: 9000 + i,
      lang: "fa",
      title: `سوال مشابه ${i}`,
      content: `متن سوال مشابه ${i}`,
      other_contents: [],
    });
  }
  return { status: true, message: "ok", data: items };
}

// fetchApi spy: records calls, routes by path
function makeFetchApi(routes, { calls } = {}) {
  const record = calls || [];
  return async function fetchApi(pathname, options = {}) {
    record.push({ pathname, options });
    const route = routes.find((r) => r.match.test(pathname));
    if (!route) throw new Error(`unexpected fetch: ${pathname}`);
    if (route.reject) throw new Error(route.reject);
    if (typeof route.body === "function") return route.body();
    return route.body;
  };
}

// ---------------------------------------------------------------------------
// 1. Helper unit tests (no build required)
// ---------------------------------------------------------------------------

const helper = require(path.join(
  ROOT,
  "components",
  "seo",
  "questionAnswerSsr.cjs",
));

// --- a. SWR key identity ---------------------------------------------------

test("SWR key builders are byte-identical to the client useSWR keys", () => {
  // pages/question_answer/[id]/index.js:
  //   useSWR(query?.id && `user/question?id=${query?.id}`)
  //   useSWR(query?.id && `user/question/answer?question_id=${query?.id}`)
  //   useSWR(`user/question/similar-questions?id=${dataQuestion?.data?.result?.[0]?.id}`)
  assert.equal(helper.questionKey("282366"), "user/question?id=282366");
  assert.equal(
    helper.answerKey("282366"),
    "user/question/answer?question_id=282366",
  );
  assert.equal(
    helper.similarKey(282366),
    "user/question/similar-questions?id=282366",
  );
});

// --- b. shape validators ---------------------------------------------------

test("isValidQuestionBody accepts the real shape, rejects everything else", () => {
  assert.equal(helper.isValidQuestionBody(questionBody()), true);
  assert.equal(helper.isValidQuestionBody(undefined), false);
  assert.equal(helper.isValidQuestionBody(null), false);
  assert.equal(helper.isValidQuestionBody([]), false);
  assert.equal(helper.isValidQuestionBody({ status: false, data: null }), false);
  assert.equal(helper.isValidQuestionBody({ status: true, data: null }), false);
  assert.equal(helper.isValidQuestionBody({ status: true, data: "x" }), false);
  assert.equal(helper.isValidQuestionBody({ status: true, data: {} }), false);
  assert.equal(
    helper.isValidQuestionBody({ status: true, data: { result: null } }),
    false,
  );
  assert.equal(
    helper.isValidQuestionBody({ status: true, data: { result: [1, 2] } }),
    false,
  );
});

test("isValidAnswersBody requires status:true and a data array", () => {
  assert.equal(helper.isValidAnswersBody(answersBody()), true);
  // A valid EMPTY answer list is still valid (question without answers).
  assert.equal(helper.isValidAnswersBody({ status: true, data: [] }), true);
  assert.equal(helper.isValidAnswersBody(undefined), false);
  assert.equal(helper.isValidAnswersBody({ status: false, data: null }), false);
  assert.equal(helper.isValidAnswersBody({ status: true, data: null }), false);
  assert.equal(helper.isValidAnswersBody({ status: true, data: {} }), false);
  assert.equal(
    helper.isValidAnswersBody({ status: true, data: { result: [] } }),
    false,
  );
});

test("isValidSimilarBody requires status:true and a data array", () => {
  assert.equal(helper.isValidSimilarBody(similarBody()), true);
  assert.equal(helper.isValidSimilarBody({ status: true, data: [] }), true);
  assert.equal(helper.isValidSimilarBody(undefined), false);
  assert.equal(helper.isValidSimilarBody({ status: false, data: null }), false);
  assert.equal(helper.isValidSimilarBody({ status: true, data: {} }), false);
});

// --- c. buildSsrFallback ----------------------------------------------------

test("buildSsrFallback seeds verbatim bodies under the exact client keys", () => {
  const q = questionBody();
  const a = answersBody();
  const s = similarBody();
  const fb = helper.buildSsrFallback({
    routeId: "282366",
    questionId: 282366,
    questionBody: q,
    answersBody: a,
    similarBody: s,
  });
  assert.deepEqual(Object.keys(fb).sort(), [
    "user/question/answer?question_id=282366",
    "user/question/similar-questions?id=282366",
    "user/question?id=282366",
  ]);
  // Verbatim preservation (no remapping, no mutation of the inputs).
  assert.deepEqual(fb["user/question?id=282366"], q);
  assert.deepEqual(fb["user/question/answer?question_id=282366"], a);
  assert.deepEqual(fb["user/question/similar-questions?id=282366"], s);
});

test("buildSsrFallback: question and answer keys use the ROUTE id, similar uses the QUESTION id", () => {
  const fb = helper.buildSsrFallback({
    routeId: "0282366",
    questionId: 282366,
    questionBody: questionBody(),
    answersBody: answersBody(),
    similarBody: similarBody(),
  });
  assert.ok(fb["user/question?id=0282366"], "question key must use route id");
  assert.ok(
    fb["user/question/answer?question_id=0282366"],
    "answer key must use route id",
  );
  assert.ok(
    fb["user/question/similar-questions?id=282366"],
    "similar key must use the API question id",
  );
});

test("buildSsrFallback: an invalid or missing optional body omits only its own key", () => {
  const base = {
    routeId: "282366",
    questionId: 282366,
    questionBody: questionBody(),
  };
  // answers rejected by the validator -> omitted
  let fb = helper.buildSsrFallback({
    ...base,
    answersBody: { status: true, data: null },
    similarBody: similarBody(),
  });
  assert.deepEqual(Object.keys(fb).sort(), [
    "user/question/similar-questions?id=282366",
    "user/question?id=282366",
  ]);
  // similar rejected -> omitted
  fb = helper.buildSsrFallback({
    ...base,
    answersBody: answersBody(),
    similarBody: { status: false, data: null },
  });
  assert.deepEqual(Object.keys(fb).sort(), [
    "user/question/answer?question_id=282366",
    "user/question?id=282366",
  ]);
  // question body invalid (defensive: GSSP guards this upstream) -> omitted
  fb = helper.buildSsrFallback({
    ...base,
    questionBody: { status: true, data: { result: null } },
    answersBody: answersBody(),
  });
  assert.deepEqual(Object.keys(fb), ["user/question/answer?question_id=282366"]);
});

// --- d. SEO builder ----------------------------------------------------------

test("selectQuestionTitle: locale match from other_contents, then origin, then title/content", () => {
  const q = questionBody().data.result[0];
  assert.equal(helper.selectQuestionTitle(q, "fa"), "عنوان اصلی سوال");
  assert.equal(
    helper.selectQuestionTitle(q, "ar"),
    "ما هي آثار الاعتقاد بالمهدوية؟",
  );
  assert.equal(
    helper.selectQuestionTitle(q, "en"),
    "What are the effects of believing in the Mahdi?",
  );
  // fr has no other_contents entry -> origin text
  assert.equal(helper.selectQuestionTitle(q, "fr"), "عنوان اصلی سوال");
  // no other_contents at all -> origin title field
  assert.equal(
    helper.selectQuestionTitle({ title: "T", content: "C", other_contents: [] }, "en"),
    "T",
  );
  // nothing usable -> empty string
  assert.equal(helper.selectQuestionTitle({}, "en"), "");
  assert.equal(helper.selectQuestionTitle(null, "en"), "");
});

test("sanitizeForMeta strips tags, decodes entities, collapses whitespace", () => {
  assert.equal(helper.sanitizeForMeta("hello <b>world</b>"), "hello world");
  assert.equal(helper.sanitizeForMeta("a<br/>b\n\t c"), "a b c");
  assert.equal(helper.sanitizeForMeta("a &amp; b &lt;c&gt;"), "a & b <c>");
  assert.equal(helper.sanitizeForMeta("x&nbsp;y&#32;z"), "x y z");
  assert.equal(helper.sanitizeForMeta("x&#x27;y"), "x'y");
  assert.equal(helper.sanitizeForMeta("&laquo;quote&raquo;"), "«quote»");
  assert.equal(helper.sanitizeForMeta(null), "");
  assert.equal(helper.sanitizeForMeta(undefined), "");
  assert.equal(helper.sanitizeForMeta("<div><span></span></div>"), "");
  assert.equal(helper.sanitizeForMeta("no entities here"), "no entities here");
});

test("truncateForMeta keeps short text, cuts long text at a word boundary <= 160", () => {
  const short = "short description";
  assert.equal(helper.truncateForMeta(short), short);
  assert.equal(helper.truncateForMeta(""), "");

  const long =
    "word ".repeat(60).trim(); // 299 chars, spaces every 5 chars
  const cut = helper.truncateForMeta(long, 160);
  assert.ok(cut.length <= 160, `length ${cut.length} must be <= 160`);
  assert.ok(!/ $/.test(cut), "must not end with a space");
  assert.ok(cut.length > 140, `cut ${cut.length} is unreasonably short`);

  // no word boundary in the first half -> hard cut, still <= limit
  const nospace = "x".repeat(200);
  const hard = helper.truncateForMeta(nospace, 160);
  assert.ok(hard.length <= 160);
  assert.equal(hard, "x".repeat(159) + "…");
});

test("buildDescription: answer content first, sanitized; falls back to the question title", () => {
  assert.equal(
    helper.buildDescription("answer <b>text</b>", "Question Title"),
    "answer text",
  );
  // empty answer -> title
  assert.equal(helper.buildDescription("", "Question Title"), "Question Title");
  // tag-only answer -> title
  assert.equal(helper.buildDescription("<b></b>", "Question Title"), "Question Title");
  // both empty -> ""
  assert.equal(helper.buildDescription(undefined, undefined), "");
  // long answer is truncated
  const long = "a ".repeat(200).trim();
  assert.ok(helper.buildDescription(long, "T").length <= 160);
});

test("buildCanonicalUrl follows the sitemap convention (fa unprefixed)", () => {
  assert.equal(
    helper.buildCanonicalUrl("282366", "fa"),
    "https://parsaqa.com/question_answer/282366",
  );
  assert.equal(
    helper.buildCanonicalUrl("282366", "en"),
    "https://parsaqa.com/en/question_answer/282366",
  );
  assert.equal(
    helper.buildCanonicalUrl("282366", "ar"),
    "https://parsaqa.com/ar/question_answer/282366",
  );
  assert.equal(
    helper.buildCanonicalUrl("282366", "fr"),
    "https://parsaqa.com/fr/question_answer/282366",
  );
});

test("buildQuestionAnswerSeo: single-string locale-aware title, sanitized description, canonical", () => {
  const q = questionBody().data.result[0];
  const a = answersBody().data[0];
  const siteNames = { fa: "پارسا", en: "Parsa", ar: "بارسا", fr: "Parsa" };

  for (const locale of ["fa", "en", "ar", "fr"]) {
    const seo = helper.buildQuestionAnswerSeo({
      routeId: "282366",
      locale,
      question: q,
      firstAnswer: a,
      siteName: siteNames[locale],
    });
    // The title must be ONE string (React 19 SSR multi-expression trap).
    assert.equal(typeof seo.title, "string", `${locale}: title is a string`);
    assert.ok(seo.title.includes("|"), `${locale}: title has the site separator`);
    assert.ok(seo.title.endsWith(`| ${siteNames[locale]}`));
    assert.equal(seo.canonical, helper.buildCanonicalUrl("282366", locale));
    // description = sanitized answer content (no tags, entities decoded)
    assert.equal(seo.description, "این پاسخ تستی است & ادامه آن");
  }

  // no answer -> description falls back to the question title
  const noAnswer = helper.buildQuestionAnswerSeo({
    routeId: "282366",
    locale: "fa",
    question: q,
    firstAnswer: undefined,
    siteName: "پارسا",
  });
  assert.equal(noAnswer.description, "عنوان اصلی سوال");

  // empty title edge case: title degrades to the site name alone
  const emptyTitle = helper.buildQuestionAnswerSeo({
    routeId: "282366",
    locale: "en",
    question: { other_contents: [], title: "", content: "" },
    firstAnswer: undefined,
    siteName: "Parsa",
  });
  assert.equal(emptyTitle.title, "Parsa");
  assert.equal(emptyTitle.description, "");
});

// --- e. buildQuestionAnswerServerProps (dependency-injected fetchApi) --------

const PROPS = { params: { id: "282366" } };

test("GSSP logic: all endpoints valid → 3 seeded keys, seo + translations, no lang param", async () => {
  const calls = [];
  const props = await helper.buildQuestionAnswerServerProps(
    { ...PROPS, locale: "fa" },
    {
      fetchApi: makeFetchApi(
        [
          { match: /^user\/question$/, body: questionBody() },
          { match: /question\/answer/, body: answersBody() },
          { match: /similar-questions/, body: similarBody() },
        ],
        { calls },
      ),
    },
  );

  assert.equal(props.notFound, undefined);
  assert.equal(props.response, undefined);
  assert.equal(props.props.ssrLocale, "fa");
  assert.ok(props.props.ssrTranslations && typeof props.props.ssrTranslations === "object");
  assert.deepEqual(Object.keys(props.props.ssrFallback).sort(), [
    "user/question/answer?question_id=282366",
    "user/question/similar-questions?id=282366",
    "user/question?id=282366",
  ]);
  assert.deepEqual(
    props.props.ssrFallback["user/question?id=282366"],
    questionBody(),
  );
  assert.ok(props.props.seo.title.length > 0);
  assert.equal(props.props.seo.canonical, "https://parsaqa.com/question_answer/282366");

  // Fetch strategy: wave 1 = question + answers, wave 2 = similar (3 calls).
  assert.equal(calls.length, 3);
  const questionCall = calls.find((c) => c.pathname === "user/question");
  assert.ok(questionCall, "question endpoint called");
  // The detail call must NOT send a lang param (it filters by origin language).
  assert.deepEqual(Object.keys(questionCall.options.params).sort(), ["id"]);
  assert.equal(questionCall.options.params.id, "282366");
  const answersCall = calls.find((c) => c.pathname === "user/question/answer");
  assert.deepEqual(answersCall.options.params, { question_id: "282366" });
  const similarCall = calls.find((c) =>
    c.pathname === "user/question/similar-questions",
  );
  assert.deepEqual(similarCall.options.params, { id: 282366 });
});

test("GSSP logic: unknown id (empty result) → notFound, wave 2 not called", async () => {
  const calls = [];
  const result = await helper.buildQuestionAnswerServerProps(
    { ...PROPS, locale: "fa" },
    {
      fetchApi: makeFetchApi(
        [
          {
            match: /^user\/question$/,
            body: { status: true, data: { total_count: 1, result: [] } },
          },
          { match: /question\/answer/, body: answersBody() },
        ],
        { calls },
      ),
    },
  );
  assert.deepEqual(result, { notFound: true });
  // Only wave 1 ran; similar questions must not be fetched for a dead id.
  assert.equal(calls.length, 2);
  assert.ok(!calls.some((c) => c.pathname.includes("similar-questions")));
});

test("GSSP logic: question fetch failure (network/HTTP/timeout) → 502", async () => {
  const res = { statusCode: 200 };
  const result = await helper.buildQuestionAnswerServerProps(
    { ...PROPS, locale: "fa", res },
    {
      fetchApi: makeFetchApi([
        { match: /^user\/question$/, reject: "network down" },
        { match: /question\/answer/, body: answersBody() },
      ]),
    },
  );
  // Next 15.2 GSSP only accepts props/redirect/notFound — the custom status
  // must be carried on res (the pipeline keeps any pre-set status >= 400).
  assert.equal(res.statusCode, 502);
  assert.deepEqual(result, { props: {} });
});

// --- revalidateOnMount contract (502 recovery + view_count) ----------------
//
// The page renders:
//   useSWR(questionKey, null, { revalidateOnMount: questionRevalidateOnMount(hasSsrQuestion) })
//
// swr@2.3.3 (index.mjs): an explicit `revalidateOnMount` OVERRIDES the
// default "no stale data → must fetch on mount" rule on the initial mount,
// and `ssrFallback` values are initial render data only — never written to
// the SWR cache. Therefore:
//   - seeded question  → revalidateOnMount false (else the view_count-
//     incrementing GET is doubled on every page view)
//   - 502 / empty props → revalidateOnMount true (else the client never
//     fetches the question at all and the page stays empty forever)

test("questionRevalidateOnMount: seeded question → false (no mount revalidation)", () => {
  assert.equal(helper.questionRevalidateOnMount(true), false);
});

test("questionRevalidateOnMount: missing SSR fallback → true (normal client fetch)", () => {
  assert.equal(helper.questionRevalidateOnMount(undefined), true);
  assert.equal(helper.questionRevalidateOnMount(null), true);
  assert.equal(helper.questionRevalidateOnMount(false), true);
});

test("GSSP logic: success props carry hasSsrQuestion=true (page skips the mount fetch)", async () => {
  const result = await helper.buildQuestionAnswerServerProps(
    { ...PROPS, locale: "fa" },
    {
      fetchApi: makeFetchApi([
        { match: /^user\/question$/, body: questionBody() },
        { match: /question\/answer/, body: answersBody() },
        { match: /similar-questions/, body: similarBody() },
      ]),
    },
  );
  assert.equal(result.props.hasSsrQuestion, true);
  assert.ok(result.props.ssrFallback["user/question?id=282366"]);
  // And the page-side mapping: seeded → no mount revalidation.
  assert.equal(helper.questionRevalidateOnMount(result.props.hasSsrQuestion), false);
});

test("GSSP logic: 502 props stay exactly {} (no hasSsrQuestion → client fetches normally)", async () => {
  const res = { statusCode: 200 };
  const result = await helper.buildQuestionAnswerServerProps(
    { ...PROPS, locale: "fa", res },
    {
      fetchApi: makeFetchApi([
        { match: /^user\/question$/, reject: "network down" },
        { match: /question\/answer/, body: answersBody() },
      ]),
    },
  );
  assert.equal(res.statusCode, 502);
  // No hasSsrQuestion anywhere in the failure props.
  assert.deepEqual(result, { props: {} });
  assert.equal(result.props.hasSsrQuestion, undefined);
  // And the page-side mapping: not seeded → normal client fetch.
  assert.equal(helper.questionRevalidateOnMount(result.props.hasSsrQuestion), true);
});

test("GSSP logic: unexpected question shape → 502 (not a valid empty question)", async () => {
  for (const bad of [
    { status: false, data: null },
    { status: true, data: null },
    { status: true, data: { result: null } },
    { status: true, data: "oops" },
  ]) {
    const res = { statusCode: 200 };
    const result = await helper.buildQuestionAnswerServerProps(
      { ...PROPS, locale: "fa", res },
      {
        fetchApi: makeFetchApi([
          { match: /^user\/question$/, body: bad },
          { match: /question\/answer/, body: answersBody() },
        ]),
      },
    );
    assert.equal(res.statusCode, 502, JSON.stringify(bad));
    assert.deepEqual(result, { props: {} }, JSON.stringify(bad));
  }
});

test("GSSP logic: answers failure omits only the answers key, page still renders", async () => {
  for (const mode of ["reject", "badshape"]) {
    const result = await helper.buildQuestionAnswerServerProps(
      { ...PROPS, locale: "fa" },
      {
        fetchApi: makeFetchApi([
          { match: /^user\/question$/, body: questionBody() },
          mode === "reject"
            ? { match: /question\/answer/, reject: "boom" }
            : { match: /question\/answer/, body: { status: true, data: null } },
          { match: /similar-questions/, body: similarBody() },
        ]),
      },
    );
    assert.equal(result.notFound, undefined);
    assert.equal(result.response, undefined);
    assert.deepEqual(Object.keys(result.props.ssrFallback).sort(), [
      "user/question/similar-questions?id=282366",
      "user/question?id=282366",
    ]);
    // seo still present, description falls back to the question title
    assert.ok(result.props.seo.description.length > 0);
  }
});

test("GSSP logic: similar failure omits only the similar key", async () => {
  const result = await helper.buildQuestionAnswerServerProps(
    { ...PROPS, locale: "fa" },
    {
      fetchApi: makeFetchApi([
        { match: /^user\/question$/, body: questionBody() },
        { match: /question\/answer/, body: answersBody() },
        { match: /similar-questions/, reject: "boom" },
      ]),
    },
  );
  assert.deepEqual(Object.keys(result.props.ssrFallback).sort(), [
    "user/question/answer?question_id=282366",
    "user/question?id=282366",
  ]);
});

test("GSSP logic: a valid empty answers array is seeded (not treated as a failed request)", async () => {
  const result = await helper.buildQuestionAnswerServerProps(
    { ...PROPS, locale: "fa" },
    {
      fetchApi: makeFetchApi([
        { match: /^user\/question$/, body: questionBody() },
        { match: /question\/answer/, body: { status: true, data: [] } },
        { match: /similar-questions/, body: similarBody() },
      ]),
    },
  );
  assert.ok(result.props.ssrFallback["user/question/answer?question_id=282366"]);
  assert.deepEqual(
    result.props.ssrFallback["user/question/answer?question_id=282366"],
    { status: true, data: [] },
  );
});

test("GSSP logic: non-numeric or missing route id → notFound without any API call", async () => {
  for (const id of ["abc", "", "12ab", null, undefined]) {
    const calls = [];
    const result = await helper.buildQuestionAnswerServerProps(
      { params: { id }, locale: "fa" },
      {
        fetchApi: makeFetchApi(
          [
            { match: /^user\/question$/, body: questionBody() },
            { match: /question\/answer/, body: answersBody() },
          ],
          { calls },
        ),
      },
    );
    assert.deepEqual(result, { notFound: true }, JSON.stringify(id));
    assert.equal(calls.length, 0, `no API calls for id=${JSON.stringify(id)}`);
  }
});

test("GSSP logic: unknown locale falls back to fa, no throw", async () => {
  const result = await helper.buildQuestionAnswerServerProps(
    { ...PROPS, locale: "zz" },
    {
      fetchApi: makeFetchApi([
        { match: /^user\/question$/, body: questionBody() },
        { match: /question\/answer/, body: answersBody() },
        { match: /similar-questions/, body: similarBody() },
      ]),
    },
  );
  assert.equal(result.props.ssrLocale, "fa");
  assert.equal(
    result.props.seo.title,
    "عنوان اصلی سوال | پارسا",
    "fa site name used for the default locale",
  );
});

test("GSSP logic: translation loading failure fails visibly (outside the API guard)", async () => {
  const emptyDir = fs.mkdtempSync(path.join(os.tmpdir(), "qa-ssr-no-locale-"));
  const originalCwd = process.cwd();
  try {
    process.chdir(emptyDir);
    await assert.rejects(
      helper.buildQuestionAnswerServerProps({ ...PROPS, locale: "fa" }, {
        fetchApi: makeFetchApi([
          { match: /^user\/question$/, body: questionBody() },
          { match: /question\/answer/, body: answersBody() },
        ]),
      }),
      /Unable to load translations/i,
    );
  } finally {
    process.chdir(originalCwd);
    fs.rmSync(emptyDir, { recursive: true, force: true });
  }
});

// ---------------------------------------------------------------------------
// 2. Compiled page module (requires `next build` first)
// ---------------------------------------------------------------------------

const PAGE_MODULE = path.join(
  ROOT,
  ".next",
  "server",
  "pages",
  "question_answer",
  "[id].js",
);

// The compiled page entry is a webpack chunk whose module.exports is a
// thenable that resolves to the page module namespace. Await it so tests
// exercise the real built artifact.
async function loadPageModule() {
  const resolved = require.resolve(PAGE_MODULE);
  delete require.cache[resolved];
  const mod = require(resolved);
  const ns = typeof mod.then === "function" ? await mod : mod;
  return ns;
}

function mockFetch(responder) {
  const original = global.fetch;
  global.fetch = responder;
  return () => {
    global.fetch = original;
  };
}

test("compiled page exports getServerSideProps (and no getStaticProps)", async () => {
  const page = await loadPageModule();
  assert.equal(
    typeof page.getServerSideProps,
    "function",
    "page must export getServerSideProps",
  );
  assert.equal(page.getStaticProps, undefined);
  assert.equal(page.getStaticPaths, undefined);
});

test("compiled GSSP end-to-end: valid id → seeded fallback + seo + locale", async () => {
  const page = await loadPageModule();
  const restore = mockFetch(async (url) => {
    const u = String(url);
    let body;
    if (u.includes("similar-questions")) body = similarBody();
    else if (u.includes("question/answer")) body = answersBody();
    else if (u.includes("user/question")) body = questionBody();
    else throw new Error(`unexpected fetch: ${u}`);
    return { ok: true, status: 200, json: async () => body };
  });
  try {
    const { props } = await page.getServerSideProps({
      params: { id: "282366" },
      locale: "ar",
    });
    assert.equal(props.ssrLocale, "ar");
    assert.deepEqual(Object.keys(props.ssrFallback).sort(), [
      "user/question/answer?question_id=282366",
      "user/question/similar-questions?id=282366",
      "user/question?id=282366",
    ]);
    // Successful GSSP always seeds the question → the page must skip its
    // mount revalidation (view_count).
    assert.equal(props.hasSsrQuestion, true);
    assert.equal(
      props.seo.title,
      "ما هي آثار الاعتقاد بالمهدوية؟ | بارسا",
    );
    assert.equal(
      props.seo.canonical,
      "https://parsaqa.com/ar/question_answer/282366",
    );
  } finally {
    restore();
  }
});

test("compiled GSSP end-to-end: unknown id → notFound", async () => {
  const page = await loadPageModule();
  const restore = mockFetch(async () => ({
    ok: true,
    status: 200,
    json: async () => ({ status: true, data: { total_count: 1, result: [] } }),
  }));
  try {
    const result = await page.getServerSideProps({
      params: { id: "999999999" },
      locale: "fa",
    });
    assert.deepEqual(result, { notFound: true });
  } finally {
    restore();
  }
});

test("compiled GSSP end-to-end: question API down → res.statusCode 502", async () => {
  const page = await loadPageModule();
  const restore = mockFetch(async (url) => {
    if (String(url).includes("user/question")) throw new Error("network down");
    return { ok: true, status: 200, json: async () => answersBody() };
  });
  try {
    const res = { statusCode: 200 };
    const result = await page.getServerSideProps({
      params: { id: "282366" },
      locale: "fa",
      res,
    });
    assert.equal(res.statusCode, 502);
    assert.deepEqual(result, { props: {} });
  } finally {
    restore();
  }
});

test("compiled GSSP end-to-end: non-numeric id → notFound without touching the API", async () => {
  const page = await loadPageModule();
  const restore = mockFetch(async () => {
    throw new Error("must not fetch for a non-numeric id");
  });
  try {
    const result = await page.getServerSideProps({
      params: { id: "abc" },
      locale: "fa",
    });
    assert.deepEqual(result, { notFound: true });
  } finally {
    restore();
  }
});
