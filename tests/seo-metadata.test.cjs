// Phase 5 SEO metadata: unit tests for the shared, client-safe helpers.
//
// These modules are used by BOTH the server (getStaticProps /
// getServerSideProps) and the browser (pages render their own <Head>), so
// every assertion here is about the deterministic metadata contract:
// canonical URLs, hreflang sets, Open Graph / Twitter fields, JSON-LD shape
// and safe serialization.
//
// Run with: node --test tests/seo-metadata.test.cjs

const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");

const metaText = require("../components/seo/metaText.cjs");
const meta = require("../components/seo/siteMetadata.cjs");
const question = require("../components/seo/questionAnswerSsr.cjs");

// ---------------------------------------------------------------------------
// metaText: moved out of questionAnswerSsr.cjs so the browser can use it too
// ---------------------------------------------------------------------------

test("metaText: strips markup, decodes entities and truncates to 160", () => {
  assert.equal(metaText.sanitizeForMeta("<b>a</b> &amp;   b"), "a & b");
  assert.equal(metaText.sanitizeForMeta(null), "");

  const long = metaText.truncateForMeta("word ".repeat(80));
  assert.ok(long.length <= 160, `length ${long.length} must be <= 160`);
  assert.ok(long.endsWith("\u2026"));

  assert.equal(metaText.truncateForMeta("short"), "short");
});

// ---------------------------------------------------------------------------
// URL / canonical / hreflang
// ---------------------------------------------------------------------------

test("localeUrl: default locale unprefixed, others prefixed, paths normalized", () => {
  assert.equal(meta.SITE_ORIGIN, "https://parsaqa.com");
  assert.equal(meta.localeUrl("fa", "/"), "https://parsaqa.com/");
  // Non-default root has NO trailing slash: /en/ is a 308 redirect in Next.
  assert.equal(meta.localeUrl("en", "/"), "https://parsaqa.com/en");
  assert.equal(meta.localeUrl("ar", "/aboutus/"), "https://parsaqa.com/ar/aboutus");
  assert.equal(
    meta.localeUrl("fa", "/questions_filter?source_id=2#frag"),
    "https://parsaqa.com/questions_filter",
  );
  assert.equal(meta.localeUrl("en", "aboutus"), "https://parsaqa.com/en/aboutus");
});

test("buildAlternates: fa/en/ar + x-default, never French", () => {
  const alternates = meta.buildAlternates("/aboutus");

  assert.deepEqual(
    alternates.map((item) => item.hreflang),
    ["fa", "en", "ar", "x-default"],
  );
  assert.equal(alternates[0].href, "https://parsaqa.com/aboutus");
  assert.equal(alternates[1].href, "https://parsaqa.com/en/aboutus");
  assert.equal(alternates[2].href, "https://parsaqa.com/ar/aboutus");
  assert.equal(alternates[3].href, "https://parsaqa.com/aboutus");

  // French is filtered out even when a caller passes it in.
  const filtered = meta.buildAlternates("/aboutus", ["fr", "en"]);
  assert.deepEqual(
    filtered.map((item) => item.hreflang),
    ["en", "x-default"],
  );

  // Homepage canonical keeps the root slash, alternates do not add one.
  const home = meta.buildAlternates("/");
  assert.equal(home[0].href, "https://parsaqa.com/");
  assert.equal(home[1].href, "https://parsaqa.com/en");
});

// ---------------------------------------------------------------------------
// Page metadata
// ---------------------------------------------------------------------------

test("buildPageSeo: canonical, OG, Twitter and JSON-LD for a translated page", () => {
  const seo = meta.buildPageSeo({
    locale: "en",
    pathname: "/aboutus",
    title: "About Parsa",
    description: "Real about text",
    siteName: "Parsa",
    pageType: "AboutPage",
    organizationDescription: "Platform description",
  });

  assert.equal(seo.title, "About Parsa");
  assert.equal(seo.description, "Real about text");
  assert.equal(seo.canonical, "https://parsaqa.com/en/aboutus");

  assert.equal(seo.openGraph.title, "About Parsa");
  assert.equal(seo.openGraph.description, "Real about text");
  assert.equal(seo.openGraph.url, seo.canonical);
  assert.equal(seo.openGraph.type, "website");
  assert.equal(seo.openGraph.siteName, "Parsa");
  assert.equal(seo.openGraph.locale, "en_US");
  assert.deepEqual(seo.openGraph.alternateLocale, ["fa_IR", "ar_AR"]);
  assert.equal(seo.openGraph.image.url, "https://parsaqa.com/parsaxl.png");
  assert.equal(seo.openGraph.image.width, 1401);
  assert.equal(seo.openGraph.image.height, 573);
  assert.ok(seo.openGraph.image.alt.includes("Parsa"));

  assert.equal(seo.twitter.card, "summary_large_image");
  assert.equal(seo.twitter.title, "About Parsa");
  assert.equal(seo.twitter.description, "Real about text");
  assert.equal(seo.twitter.image, seo.openGraph.image.url);
  assert.ok(seo.twitter.imageAlt.includes("Parsa"));

  // Alternates are part of the same object so a page can only render one set.
  assert.deepEqual(
    seo.alternates.map((item) => item.hreflang),
    ["fa", "en", "ar", "x-default"],
  );
});

test("buildPageSeo: descriptions are sanitized and truncated to 160 chars", () => {
  const seo = meta.buildPageSeo({
    locale: "fa",
    pathname: "/questions_filter",
    title: "پارسا | فیلتر سوالات",
    description: `<p>${"متن ".repeat(80)}</p>`,
    siteName: "پارسا",
  });

  assert.ok(!seo.description.includes("<"));
  assert.ok(seo.description.length <= 160);
  assert.ok(seo.description.endsWith("\u2026"));
  assert.equal(seo.canonical, "https://parsaqa.com/questions_filter");
});

test("buildPageSeo: query-dependent paths never leak query strings into the canonical", () => {
  const seo = meta.buildPageSeo({
    locale: "ar",
    pathname: "/questions_filter?source_id=2145&tags__id=1&filter=tag",
    title: "بارسا | تصفية الأسئلة",
    description: "وصف",
    siteName: "بارسا",
  });

  assert.equal(seo.canonical, "https://parsaqa.com/ar/questions_filter");
  assert.equal(seo.openGraph.url, seo.canonical);
});

// ---------------------------------------------------------------------------
// JSON-LD
// ---------------------------------------------------------------------------

test("buildWebPageJsonLd: Organization + WebSite + typed page, nothing invented", () => {
  const ld = meta.buildWebPageJsonLd({
    canonical: "https://parsaqa.com/en/aboutus",
    inLanguage: "en",
    title: "About Parsa",
    description: "Real about text",
    siteName: "Parsa",
    pageType: "AboutPage",
    organizationDescription: "Platform description",
  });

  assert.equal(ld["@context"], "https://schema.org");
  const graph = ld["@graph"];
  assert.deepEqual(
    graph.map((node) => node["@type"]),
    ["Organization", "WebSite", "AboutPage"],
  );

  const [organization, website, page] = graph;

  assert.equal(organization["@id"], "https://parsaqa.com/#organization");
  assert.equal(organization.name, "Parsa");
  assert.equal(organization.url, "https://parsaqa.com/");
  assert.equal(organization.logo["@type"], "ImageObject");
  assert.equal(organization.logo.url, "https://parsaqa.com/parsaxl.png");
  assert.equal(organization.logo.width, 1401);
  assert.equal(organization.logo.height, 573);
  assert.equal(organization.description, "Platform description");

  assert.equal(website["@id"], "https://parsaqa.com/#website");
  assert.equal(website.url, "https://parsaqa.com/");
  assert.equal(website.publisher["@id"], "https://parsaqa.com/#organization");

  assert.equal(page["@id"], "https://parsaqa.com/en/aboutus#webpage");
  assert.equal(page.url, "https://parsaqa.com/en/aboutus");
  assert.equal(page.name, "About Parsa");
  assert.equal(page.description, "Real about text");
  assert.equal(page.inLanguage, "en");
  assert.equal(page.isPartOf["@id"], "https://parsaqa.com/#website");

  // No fabricated properties: no address, ratings, reviews, social profiles,
  // phone numbers or dates that the pages do not actually render.
  const serialized = JSON.stringify(graph);
  for (const forbidden of [
    "aggregateRating",
    "review",
    "sameAs",
    "address",
    "telephone",
    "priceRange",
    "datePublished",
    "dateModified",
    "author",
  ]) {
    assert.ok(
      !serialized.includes(`"${forbidden}"`),
      `JSON-LD must not invent "${forbidden}"`,
    );
  }
});

test("serializeJsonLd: escapes script terminators while staying valid JSON", () => {
  const payload = { value: "</script><script>alert(1)</script>" };
  const serialized = meta.serializeJsonLd(payload);

  assert.ok(!serialized.includes("</script>"));
  assert.equal(JSON.parse(serialized).value, payload.value);
});

// ---------------------------------------------------------------------------
// Question detail: locale availability drives hreflang and canonical
// ---------------------------------------------------------------------------

test("selectQuestionLocales: only locales with real text, never French", () => {
  const multilingual = {
    lang: "fa",
    other_contents: [
      { lang__name: "fa", is_origin: true, text: "سوال" },
      { lang__name: "en", is_origin: false, text: "Question" },
      { lang__name: "fr", is_origin: false, text: "Question FR" },
      { lang__name: "ar", is_origin: false, text: "   " },
    ],
  };
  assert.deepEqual(question.selectQuestionLocales(multilingual), ["fa", "en"]);

  // No translated content at all → the origin language only.
  assert.deepEqual(
    question.selectQuestionLocales({ lang: "ar", other_contents: [] }),
    ["ar"],
  );

  // Missing/unknown origin → default locale.
  assert.deepEqual(question.selectQuestionLocales({}), ["fa"]);
});

test("question SEO: self-canonical when translated, origin canonical when missing", () => {
  const faEn = {
    id: 1,
    lang: "fa",
    title: "عنوان سوال",
    content: "متن",
    other_contents: [
      { lang__name: "fa", is_origin: true, text: "عنوان سوال" },
      { lang__name: "en", is_origin: false, text: "Question title" },
    ],
  };

  const fa = question.buildQuestionAnswerSeo({
    routeId: "1",
    locale: "fa",
    question: faEn,
    siteName: "پارسا",
  });
  assert.equal(fa.canonical, "https://parsaqa.com/question_answer/1");
  assert.deepEqual(
    fa.alternates.map((item) => item.hreflang),
    ["fa", "en", "x-default"],
  );
  assert.equal(fa.openGraph.locale, "fa_IR");
  assert.equal(fa.openGraph.url, fa.canonical);
  assert.equal(fa.twitter.card, "summary_large_image");

  // Arabic route exists, but this question has no Arabic text → canonical
  // points at the origin page instead of competing with it.
  const ar = question.buildQuestionAnswerSeo({
    routeId: "1",
    locale: "ar",
    question: faEn,
    siteName: "بارسا",
  });
  assert.equal(ar.canonical, "https://parsaqa.com/question_answer/1");
  assert.equal(ar.openGraph.locale, "ar_AR");
  assert.equal(ar.openGraph.url, "https://parsaqa.com/question_answer/1");
  assert.deepEqual(
    ar.alternates.map((item) => item.hreflang),
    ["fa", "en", "x-default"],
  );

  // French is out of SEO scope: its existing self-canonical is preserved.
  const fr = question.buildQuestionAnswerSeo({
    routeId: "1",
    locale: "fr",
    question: faEn,
    siteName: "Parsa",
  });
  assert.equal(fr.canonical, "https://parsaqa.com/fr/question_answer/1");
  assert.ok(!fr.alternates.some((item) => item.hreflang === "fr"));
});

test("question SEO: JSON-LD is a WebPage graph with the canonical URL", () => {
  const seo = question.buildQuestionAnswerSeo({
    routeId: "282366",
    locale: "en",
    question: {
      id: 282366,
      lang: "en",
      title: "Question title",
      content: "Body",
      other_contents: [
        { lang__name: "en", is_origin: true, text: "Question title" },
      ],
    },
    siteName: "Parsa",
    platformDescription: "Platform description",
  });

  const graph = JSON.parse(seo.jsonLd)["@graph"];
  assert.deepEqual(
    graph.map((node) => node["@type"]),
    ["Organization", "WebSite", "WebPage"],
  );
  assert.equal(graph[2].url, seo.canonical);
  assert.equal(graph[2]["@id"], `${seo.canonical}#webpage`);
  assert.equal(graph[2].inLanguage, "en");
  assert.ok(!JSON.stringify(graph).includes('"FAQPage"'));
  assert.ok(!JSON.stringify(graph).includes('"QAPage"'));
});
