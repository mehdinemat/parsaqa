// Server-side helpers for /question_answer/[id] SSR (Phase 4, Step 4).
//
// Pure functions: no React, no Next imports, no network access. The page's
// getServerSideProps is a thin wrapper around buildQuestionAnswerServerProps
// so the tests can drive the whole decision logic with a mocked fetch.
//
// The three seeded SWR keys must stay BYTE-IDENTICAL to the client useSWR
// keys in pages/question_answer/[id]/index.js:
//   user/question?id={routeId}
//   user/question/answer?question_id={routeId}
//   user/question/similar-questions?id={questionId}   (API question id)

const { fetchPublicApi } = require("../lib/serverApi.cjs");
const {
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  getLocaleTranslations,
} = require("../lib/ssrTranslations.cjs");
const { questionRevalidateOnMount } = require("./questionRevalidate.cjs");

const {
  SITE_ORIGIN, SEO_LOCALES, localeUrl, buildPageSeo,
} = require("./siteMetadata.cjs");
const {
  MAX_DESCRIPTION_LENGTH, sanitizeForMeta, truncateForMeta, buildDescription,
} = require("./metaText.cjs");

// ---------------------------------------------------------------------------
// SWR key builders (must match the client keys character-for-character)
// ---------------------------------------------------------------------------

function questionKey(routeId) {
  return `user/question?id=${routeId}`;
}

function answerKey(routeId) {
  return `user/question/answer?question_id=${routeId}`;
}

function similarKey(questionId) {
  return `user/question/similar-questions?id=${questionId}`;
}

// ---------------------------------------------------------------------------
// Shape validators: a fulfilled HTTP 200 request is not necessarily valid
// data. A body is only seeded when its structure matches what the page
// renders. Anything else is omitted (never fabricated), so the client simply
// performs its normal SWR fetch — the pre-migration behavior.
// ---------------------------------------------------------------------------

function isValidQuestionBody(body) {
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body) ||
    body.status !== true ||
    !body.data ||
    typeof body.data !== "object" ||
    Array.isArray(body.data) ||
    !Array.isArray(body.data.result)
  ) {
    return false;
  }
  // The endpoint returns at most one question. An empty result is the
  // "unknown id" case (handled as 404); otherwise result[0] must be an
  // object — anything else is an unexpected upstream shape.
  const first = body.data.result[0];
  return body.data.result.length === 0 || (first && typeof first === "object" && !Array.isArray(first));
}

function isValidAnswersBody(body) {
  return Boolean(
    body &&
      typeof body === "object" &&
      !Array.isArray(body) &&
      body.status === true &&
      Array.isArray(body.data)
  );
}

function isValidSimilarBody(body) {
  return isValidAnswersBody(body);
}

// ---------------------------------------------------------------------------
// SWR fallback map
// ---------------------------------------------------------------------------

function buildSsrFallback({
  routeId,
  questionId,
  questionBody,
  answersBody,
  similarBody,
}) {
  const ssrFallback = {};
  if (isValidQuestionBody(questionBody)) {
    ssrFallback[questionKey(routeId)] = questionBody;
  }
  if (isValidAnswersBody(answersBody)) {
    ssrFallback[answerKey(routeId)] = answersBody;
  }
  if (isValidSimilarBody(similarBody)) {
    ssrFallback[similarKey(questionId)] = similarBody;
  }
  return ssrFallback;
}

// ---------------------------------------------------------------------------
// SEO metadata
// ---------------------------------------------------------------------------

// The rendered heading uses other_contents[locale].text; the <title> follows
// the same precedence with a sensible origin fallback:
//   localized other_contents text → origin (is_origin) text → title → content
function selectQuestionTitle(question, locale) {
  const contents = Array.isArray(question?.other_contents)
    ? question.other_contents
    : [];
  const localized = contents.find(
    (entry) => entry?.lang__name === locale && sanitizeForMeta(entry.text),
  );
  if (localized) return String(localized.text).trim();
  const origin = contents.find(
    (entry) => entry?.is_origin === true && sanitizeForMeta(entry.text),
  );
  if (origin) return String(origin.text).trim();
  const fallback = [question?.title, question?.content].find(sanitizeForMeta);
  return fallback ? String(fallback).trim() : "";
}

function questionPath(routeId) {
  return `/question_answer/${String(routeId).replace(/^0+(?=\d)/, "")}`;
}

function buildCanonicalUrl(routeId, locale) {
  return localeUrl(locale, questionPath(routeId));
}

function getQuestionLocaleEvidence(question) {
  const contents = Array.isArray(question?.other_contents)
    ? question.other_contents
    : [];
  const translations = contents.filter((entry) => sanitizeForMeta(entry?.text));
  const origin = translations.find((entry) => entry.is_origin === true)?.lang__name
    || question?.lang;
  const locales = SEO_LOCALES.filter((locale) =>
    locale === origin || translations.some((entry) => entry.lang__name === locale),
  );
  return { origin, locales };
}

function selectQuestionLocales(question) {
  const { locales } = getQuestionLocaleEvidence(question);
  return locales.length ? locales : [DEFAULT_LOCALE];
}

function buildQuestionAnswerSeo({
  routeId,
  locale,
  question,
  firstAnswer,
  siteName,
  platformDescription,
}) {
  const questionTitle = sanitizeForMeta(selectQuestionTitle(question, locale));
  const name = String(siteName || "").trim();
  const title = questionTitle && name ? `${questionTitle} | ${name}` : questionTitle || name;
  if (!SEO_LOCALES.includes(locale)) {
    return {
      title,
      description: buildDescription(firstAnswer?.content, questionTitle),
      canonical: buildCanonicalUrl(routeId, locale),
      alternates: [],
    };
  }

  const { origin, locales } = getQuestionLocaleEvidence(question);
  const canonicalLocale = locales.length && !locales.includes(locale)
    ? locales.includes(origin) ? origin : locales[0]
    : locale;
  return buildPageSeo({
    locale,
    pathname: questionPath(routeId),
    title,
    description: firstAnswer?.content,
    descriptionFallback: questionTitle,
    siteName: name,
    canonicalLocale,
    alternateLocales: locales,
    organizationDescription: platformDescription,
  });
}

// ---------------------------------------------------------------------------
// getServerSideProps logic (two waves, graceful degradation)
// ---------------------------------------------------------------------------
//
//   wave 1 (parallel): user/question?id=         (critical)
//                      user/question/answer?question_id=  (optional)
//   wave 2 (after question validation):
//                      user/question/similar-questions?id=  (optional)
//
//   question fetch failure / unexpected shape → 502 (upstream failure)
//   question result empty                     → 404 (notFound)
//   non-numeric / missing route id            → 404 (no API call)
//   answers / similar failure or bad shape    → that key omitted from
//                                               ssrFallback, page still renders
//
// No `lang` param is sent to the detail endpoint: it filters by ORIGIN
// language and returns an empty result for translated questions (verified).

// Next 15.2 Pages Router: getServerSideProps may only return `props`,
// `redirect` or `notFound` — any other key (e.g. `response`) throws E394 and
// the request ends up as a bare 500. The documented mechanism for a custom
// status code is to set `res.statusCode` on the response object before
// returning props; the render pipeline preserves any pre-set status >= 400
// (next-server.js: `if (!res.statusCode || res.statusCode < 400)`).
// The page shell still renders. The 502 props must stay EXACTLY `{}`:
// without `hasSsrQuestion` the page's question query allows its normal
// mount fetch (see questionRevalidateOnMount), so the client still attempts
// to load the question (and recovers if the API comes back).
function markApiFailure(res) {
  if (res) {
    res.statusCode = 502;
  }
  return { props: {} };
}

// The page renders:
//   useSWR(questionKey, null, { revalidateOnMount: questionRevalidateOnMount(hasSsrQuestion) })
//
// The function itself lives in ./questionRevalidate.cjs — a client-safe
// module with no Node builtins — because the page uses it in client-rendered
// code. A client-side import of THIS module would drag ssrTranslations.cjs
// (node:fs / node:path) into the browser bundle and fail the client
// compilation (UnhandledSchemeError). Re-exported here so the test suite
// can keep exercising the whole contract from one place; see
// ./questionRevalidate.cjs for the full rationale.

async function buildQuestionAnswerServerProps(context, options = {}) {
  const fetchApi = options.fetchApi || fetchPublicApi;
  const { params, locale, res } = context;

  const selectedLocale = SUPPORTED_LOCALES.includes(locale)
    ? locale
    : DEFAULT_LOCALE;

  // Translation loading is deliberately OUTSIDE the API guard: a missing or
  // invalid locale file is a real deployment defect and must fail the render
  // visibly, not be silently swallowed (same convention as Step 3).
  const ssrTranslations = getLocaleTranslations(selectedLocale);

  const routeId =
    typeof params?.id === "string" ? params.id.trim() : "";
  if (!/^\d+$/.test(routeId)) {
    return { notFound: true };
  }

  const [questionSettled, answersSettled] = await Promise.allSettled([
    fetchApi("user/question", { params: { id: routeId } }),
    fetchApi("user/question/answer", { params: { question_id: routeId } }),
  ]);

  if (questionSettled.status === "rejected") {
    console.error(
      `[question_answer/${routeId}] question API failed:`,
      questionSettled.reason?.message,
    );
    return markApiFailure(res);
  }

  if (!isValidQuestionBody(questionSettled.value)) {
    console.error(
      `[question_answer/${routeId}] question API returned an unexpected shape`,
    );
    return markApiFailure(res);
  }

  if (questionSettled.value.data.result.length === 0) {
    return { notFound: true };
  }

  const question = questionSettled.value.data.result[0];
  const questionId = question?.id ?? routeId;

  // Wave 2 only runs for a valid question: the similar-questions key is built
  // from the API question id, which does not exist before wave 1 resolves.
  let similarBody;
  const similarSettled = await fetchApi("user/question/similar-questions", {
    params: { id: questionId },
  }).then(
    (body) => ({ status: "fulfilled", value: body }),
    (reason) => ({ status: "rejected", reason }),
  );
  if (similarSettled.status === "fulfilled") {
    similarBody = similarSettled.value;
  } else {
    console.error(
      `[question_answer/${routeId}] similar-questions API failed:`,
      similarSettled.reason?.message,
    );
  }

  let answersBody;
  if (answersSettled.status === "fulfilled") {
    answersBody = answersSettled.value;
  } else {
    console.error(
      `[question_answer/${routeId}] answers API failed:`,
      answersSettled.reason?.message,
    );
  }

  const ssrFallback = buildSsrFallback({
    routeId,
    questionId,
    questionBody: questionSettled.value,
    answersBody,
    similarBody,
  });

  const firstAnswer = Array.isArray(answersBody?.data) ? answersBody.data[0] : undefined;
  const seo = buildQuestionAnswerSeo({
    routeId,
    locale: selectedLocale,
    question,
    // Use the displayed answer when its known language matches. Otherwise
    // the question text is a stable description before client translation.
    firstAnswer: SEO_LOCALES.includes(selectedLocale) && firstAnswer?.lang
      && firstAnswer.lang !== selectedLocale ? undefined : firstAnswer,
    siteName: ssrTranslations?.parsa,
    platformDescription: ssrTranslations?.footer_parsa_info,
  });

  return {
    props: {
      ssrLocale: selectedLocale,
      ssrTranslations,
      ssrFallback,
      seo,
      // Present on every successful render (the question fallback is always
      // seeded here). The page uses it to decide revalidateOnMount — see
      // questionRevalidateOnMount.
      hasSsrQuestion: true,
    },
  };
}

module.exports = {
  SITE_ORIGIN,
  MAX_DESCRIPTION_LENGTH,
  questionKey,
  answerKey,
  similarKey,
  isValidQuestionBody,
  isValidAnswersBody,
  isValidSimilarBody,
  buildSsrFallback,
  sanitizeForMeta,
  truncateForMeta,
  buildDescription,
  selectQuestionTitle,
  selectQuestionLocales,
  buildCanonicalUrl,
  buildQuestionAnswerSeo,
  buildQuestionAnswerServerProps,
  markApiFailure,
  questionRevalidateOnMount,
};
