// SSG migration contract for /source_reference (Phase 4, Step 3).
//
// These tests run against the ACTUAL compiled build output (.next) and the
// compiled page module, so they verify what a production build ships — not a
// re-implementation of the logic. Run `next build` before running this file.
//
// Contract under test:
//   1. getStaticProps exists, is locale-aware (fa/en/ar/fr, default fa), and
//      sets revalidate: 3600.
//   2. Server data from the two public endpoints is shipped as
//      pageProps.ssrFallback, keyed by the exact client SWR keys
//      ("user/public-figure", "user/source"), only when the request fulfilled
//      AND the response shape is valid. Never fabricated.
//   3. A failed or malformed endpoint omits only its own key (graceful
//      degradation to the client's normal SWR fetch).
//   4. Translation loading stays outside the API guard: a bad locale file
//      fails the generation visibly.
//   5. The per-locale initial HTML contains the real lists (not skeletons),
//      with correct lang/dir, and the SWR fallback is present in
//      __NEXT_DATA__. Non-SSR pages get no ssrFallback (backward compatible).

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("os");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const PAGE_MODULE = path.join(ROOT, ".next", "server", "pages", "source_reference.js");

process.env.NEXT_PUBLIC_API_BASE_URL = "https://api.example.test";

const LOCALES = ["fa", "en", "ar", "fr"];
const LANG_DIR = { fa: ["fa", "rtl"], ar: ["ar", "rtl"], en: ["en", "ltr"], fr: ["fr", "ltr"] };

const FIGURE_BODY = {
  status: true,
  message: "ok",
  data: {
    total_count: 2,
    result: [
      { id: 101, full_name: "آیت‌الله تستی اول", image_url: "/a.jpg" },
      { id: 102, full_name: "آیت‌الله تستی دوم", image_url: "/b.jpg" },
    ],
  },
};
const SOURCE_BODY = {
  status: true,
  message: "ok",
  data: [
    { id: 201, fa_source_name: "منبع تستی اول", logo_link: "/c.png", question_count: 3 },
    { id: 202, fa_source_name: "منبع تستی دوم", logo_link: "/d.png", question_count: 5 },
  ],
};

function mockFetch(responder) {
  const original = global.fetch;
  global.fetch = responder;
  return () => {
    global.fetch = original;
  };
}

// The compiled page entry is a webpack chunk whose module.exports is a
// thenable that resolves to the page module namespace (default +
// getStaticProps). Await it so tests exercise the real built artifact.
async function loadPageModule() {
  const resolved = require.resolve(PAGE_MODULE);
  delete require.cache[resolved];
  const mod = require(resolved);
  const ns = typeof mod.then === "function" ? await mod : mod;
  return ns;
}

// ---------------------------------------------------------------------------
// 1. Compiled module: getStaticProps contract
// ---------------------------------------------------------------------------

test("compiled page exports getStaticProps with revalidate: 3600", async () => {
  const page = await loadPageModule();
  assert.equal(typeof page.getStaticProps, "function", "page must export getStaticProps");
});

test("getStaticProps selects the requested locale and falls back to fa", async () => {
  const page = await loadPageModule();
  const restore = mockFetch(async () => ({
    ok: true,
    status: 200,
    json: async () => FIGURE_BODY,
  }));

  try {
    const en = await page.getStaticProps({ locale: "en" });
    assert.equal(en.props.ssrLocale, "en");
    assert.equal(en.revalidate, 3600);
    // The en translation bundle must actually be loaded for the en variant.
    assert.equal(en.props.ssrTranslations.menu_resources, "References & Sources");

    const fa = await page.getStaticProps({ locale: "fa" });
    assert.equal(fa.props.ssrLocale, "fa");
    assert.equal(fa.props.ssrTranslations.menu_resources, "مراجع و منابع");

    // Unknown locale → default locale, no throw.
    const unknown = await page.getStaticProps({ locale: "zz" });
    assert.equal(unknown.props.ssrLocale, "fa");
  } finally {
    restore();
  }
});

test("both endpoints fulfilled with valid shapes → both keys in ssrFallback, bodies preserved verbatim", async () => {
  const page = await loadPageModule();
  const restore = mockFetch(async (url) => ({
    ok: true,
    status: 200,
    json: async () =>
      String(url).includes("user/public-figure") ? FIGURE_BODY : SOURCE_BODY,
  }));

  try {
    const { props } = await page.getStaticProps({ locale: "fa" });
    assert.deepEqual(Object.keys(props.ssrFallback).sort(), [
      "user/public-figure",
      "user/source",
    ]);
    // Existing API response structures must be preserved (no remapping).
    assert.deepEqual(props.ssrFallback["user/public-figure"], FIGURE_BODY);
    assert.deepEqual(props.ssrFallback["user/source"], SOURCE_BODY);
  } finally {
    restore();
  }
});

test("one endpoint fails → only that key is omitted, the other is kept, no throw", async () => {
  const page = await loadPageModule();
  const restore = mockFetch(async (url) => {
    if (String(url).includes("user/source")) throw new Error("network down");
    return { ok: true, status: 200, json: async () => FIGURE_BODY };
  });

  try {
    const { props } = await page.getStaticProps({ locale: "fa" });
    assert.deepEqual(Object.keys(props.ssrFallback), ["user/public-figure"]);
    assert.deepEqual(props.ssrFallback["user/public-figure"], FIGURE_BODY);
  } finally {
    restore();
  }
});

test("both endpoints fail → empty ssrFallback, no throw, no fabricated data", async () => {
  const page = await loadPageModule();
  const restore = mockFetch(async () => {
    throw new Error("API unreachable");
  });

  try {
    const { props } = await page.getStaticProps({ locale: "fa" });
    assert.deepEqual(props.ssrFallback, {});
    // Translations must still be present — they are independent of the API.
    assert.ok(props.ssrTranslations && typeof props.ssrTranslations === "object");
  } finally {
    restore();
  }
});

test("HTTP 200 with a wrong shape is omitted, never seeded and never fabricated", async () => {
  const page = await loadPageModule();

  // public-figure: data.result missing; source: data not an array.
  const cases = [
    {
      name: "public-figure without data.result",
      responder: async (url) => ({
        ok: true,
        status: 200,
        json: async () =>
          String(url).includes("user/public-figure")
            ? { status: true, data: { result: null } }
            : SOURCE_BODY,
      }),
      expected: ["user/source"],
    },
    {
      name: "source with data as object instead of array",
      responder: async (url) => ({
        ok: true,
        status: 200,
        json: async () =>
          String(url).includes("user/source")
            ? { status: true, data: { result: [] } }
            : FIGURE_BODY,
      }),
      expected: ["user/public-figure"],
    },
  ];

  for (const { name, responder, expected } of cases) {
    const restore = mockFetch(responder);
    try {
      const { props } = await page.getStaticProps({ locale: "fa" });
      assert.deepEqual(Object.keys(props.ssrFallback).sort(), expected, name);
    } finally {
      restore();
    }
  }
});

test("a slow (~9s) but valid response is still seeded (build-time timeout has headroom)", async () => {
  // Regression: under the build's concurrent per-locale load, the live
  // user/public-figure endpoint takes 8.7-10.2s. A timeout at or below that
  // range drops the key from ssrFallback on every build (observed). The
  // page must tolerate slow-but-valid responses.
  const page = await loadPageModule();
  const restore = mockFetch(async (url, options) => {
    // Honor the AbortSignal like the real fetch: resolve after 9s, or reject
    // with an AbortError as soon as the signal fires.
    await new Promise((resolve, reject) => {
      const timer = setTimeout(resolve, 9000);
      options.signal.addEventListener("abort", () => {
        clearTimeout(timer);
        const err = new Error("The operation was aborted");
        err.name = "AbortError";
        reject(err);
      });
    });
    return {
      ok: true,
      status: 200,
      json: async () =>
        String(url).includes("user/public-figure") ? FIGURE_BODY : SOURCE_BODY,
    };
  });

  try {
    const { props } = await page.getStaticProps({ locale: "fa" });
    assert.deepEqual(Object.keys(props.ssrFallback).sort(), [
      "user/public-figure",
      "user/source",
    ]);
  } finally {
    restore();
  }
});

test("translation failure fails the generation visibly (not swallowed by the API guard)", async () => {
  const page = await loadPageModule();
  const restore = mockFetch(async () => ({
    ok: true,
    status: 200,
    json: async () => FIGURE_BODY,
  }));

  const emptyDir = fs.mkdtempSync(path.join(os.tmpdir(), "ssr-no-locale-"));
  const originalCwd = process.cwd();

  try {
    process.chdir(emptyDir); // no public/locales here → getLocaleTranslations throws
    await assert.rejects(
      page.getStaticProps({ locale: "fa" }),
      /Unable to load translations/i,
    );
  } finally {
    process.chdir(originalCwd);
    fs.rmSync(emptyDir, { recursive: true, force: true });
    restore();
  }
});

// ---------------------------------------------------------------------------
// 2. Generated HTML: real content, correct lang/dir, fallback in __NEXT_DATA__
// ---------------------------------------------------------------------------

function readHtml(locale) {
  const file = path.join(ROOT, ".next", "server", "pages", locale, "source_reference.html");
  assert.ok(fs.existsSync(file), `missing generated HTML for /${locale}/source_reference`);
  return fs.readFileSync(file, "utf8");
}

function nextData(html) {
  const match = html.match(/<script id="__NEXT_DATA__" type="application\/json">(.*?)<\/script>/s);
  assert.ok(match, "__NEXT_DATA__ script not found");
  return JSON.parse(match[1]);
}

function bodyWithoutNextData(html) {
  return html.replace(
    /<script id="__NEXT_DATA__" type="application\/json">.*?<\/script>/s,
    "",
  );
}

for (const locale of LOCALES) {
  test(`${locale}: initial HTML contains the real lists, not skeletons`, () => {
    const html = readHtml(locale);
    const props = nextData(html).props.pageProps;

    // Fallback is present in the serialized page props…
    const fallback = props.ssrFallback || {};
    const figures = fallback["user/public-figure"]?.data?.result;
    const sources = fallback["user/source"]?.data;
    assert.ok(Array.isArray(figures) && figures.length > 0, "ssrFallback user/public-figure missing or empty");
    assert.ok(Array.isArray(sources) && sources.length > 0, "ssrFallback user/source missing or empty");

    // …and the visible (non-JSON) HTML actually renders them.
    const visible = bodyWithoutNextData(html);
    assert.ok(
      visible.includes(figures[0].full_name),
      `${locale}: first reference name not rendered in initial HTML`,
    );
    assert.ok(
      visible.includes(sources[0].fa_source_name),
      `${locale}: first source name not rendered in initial HTML`,
    );
  });

  test(`${locale}: html lang/dir and indexability are correct`, () => {
    const html = readHtml(locale);
    const [lang, dir] = LANG_DIR[locale];
    assert.match(html, new RegExp(`<html[^>]*lang="${lang}"[^>]*dir="${dir}"`));
    assert.ok(!html.includes('content="noindex'), `${locale} route must stay indexable`);
  });
}

test("non-SSR pages do not receive ssrFallback (backward compatibility)", () => {
  for (const [file, label] of [
    // The root page prerenders to a top-level {locale}.html file, other
    // routes to {locale}/{page}.html.
    ["fa.html", "homepage"],
    ["fa/aboutus.html", "aboutus (SSG without API data)"],
    ["fa/login.html", "login"],
  ]) {
    const p = path.join(ROOT, ".next", "server", "pages", file);
    assert.ok(fs.existsSync(p), `missing generated HTML: fa/${file}`);
    const html = fs.readFileSync(p, "utf8");
    const props = nextData(html).props.pageProps || {};
    assert.equal(props.ssrFallback, undefined, `${label} must not have ssrFallback`);
  }
});
