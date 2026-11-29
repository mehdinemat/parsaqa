const test = require("node:test");
const assert = require("node:assert/strict");

process.env.NEXT_PUBLIC_API_BASE_URL = "https://api.example.test";

const translationsModule = "../components/lib/ssrTranslations.cjs";
const localeI18nModule = "../components/lib/localeI18n.cjs";
const serverApiModule = "../components/lib/serverApi.cjs";

test("loads each supported locale's translation bundle including sparse French", () => {
  const { getLocaleTranslations } = require(translationsModule);

  for (const locale of ["fa", "en", "ar", "fr"]) {
    const translations = getLocaleTranslations(locale);
    assert.equal(typeof translations, "object");
    assert.ok(Object.keys(translations).length > 0);
  }

  assert.equal(getLocaleTranslations("fr").about_page, "À propos de");
});

test("isolates initialized i18next instances without replacing the react-i18next default", () => {
  const { getI18n } = require("react-i18next");
  const { createLocaleI18n } = require(localeI18nModule);
  const defaultBefore = getI18n();

  const fa = createLocaleI18n("fa", { greeting: "سلام" });
  const en = createLocaleI18n("en", { greeting: "Hello" });

  assert.notEqual(fa, en);
  assert.equal(fa.language, "fa");
  assert.equal(en.language, "en");
  assert.equal(fa.t("greeting"), "سلام");
  assert.equal(en.t("greeting"), "Hello");
  assert.equal(getI18n(), defaultBefore);
});

test("server API helper sends public GET with timeout and parses JSON", async () => {
  const { fetchPublicApi } = require(serverApiModule);
  const originalFetch = global.fetch;
  let captured;

  global.fetch = async (url, options) => {
    captured = { url, options };
    return {
      ok: true,
      status: 200,
      json: async () => ({ status: true, data: { result: [] } }),
    };
  };

  try {
    const result = await fetchPublicApi("user/public-figure", {
      params: { page: 2, lang: "en" },
      timeoutMs: 1500,
    });
    assert.deepEqual(result, { status: true, data: { result: [] } });
    assert.match(captured.url, /\/api\/user\/public-figure\?page=2&lang=en$/);
    assert.equal(captured.options.method, "GET");
    assert.equal(captured.options.headers.accept, "application\/json");
    assert.ok(captured.options.signal);
    assert.equal(captured.options.headers.Authorization, undefined);
  } finally {
    global.fetch = originalFetch;
  }
});

test("server API helper always issues GET — caller options cannot override the method", async () => {
  const { fetchPublicApi } = require(serverApiModule);
  const originalFetch = global.fetch;
  let captured;

  global.fetch = async (url, options) => {
    captured = { url, options };
    return { ok: true, status: 200, json: async () => ({ ok: 1 }) };
  };

  try {
    // A caller that (mistakenly) passes method/body must not turn the public
    // GET into something else. The helper is a GET-only public API client.
    await fetchPublicApi("user/public-figure", {
      method: "POST",
      body: JSON.stringify({ a: 1 }),
      timeoutMs: 1000,
    });
    assert.equal(captured.options.method, "GET");
    assert.equal(captured.options.headers.Authorization, undefined);
    assert.equal(captured.options.headers.Cookie, undefined);
  } finally {
    global.fetch = originalFetch;
  }
});

test("server API helper builds correct URLs across base/endpoint/param shapes", async () => {
  const { fetchPublicApi } = require(serverApiModule);
  const originalFetch = global.fetch;
  const originalBase = process.env.NEXT_PUBLIC_API_BASE_URL;
  const urls = [];

  global.fetch = async (url) => {
    urls.push(url);
    return { ok: true, status: 200, json: async () => ({}) };
  };

  const cases = [
    // [base, pathname, params, expectedUrl]
    ["https://api.example.test", "user/public-figure", { page: 2 }, "https://api.example.test/api/user/public-figure?page=2"],
    ["https://api.example.test/", "user/public-figure", { page: 2 }, "https://api.example.test/api/user/public-figure?page=2"],
    ["https://api.example.test///", "user/public-figure", { page: 2 }, "https://api.example.test/api/user/public-figure?page=2"],
    ["https://api.example.test", "/user/public-figure", {}, "https://api.example.test/api/user/public-figure"],
    ["https://api.example.test", "user/public-figure", { q: "a b&c", empty: null, undef: undefined }, "https://api.example.test/api/user/public-figure?q=a+b%26c"],
  ];

  try {
    for (const [base, pathname, params, expected] of cases) {
      process.env.NEXT_PUBLIC_API_BASE_URL = base;
      await fetchPublicApi(pathname, { params });
      assert.equal(urls[urls.length - 1], expected, `base=${base} path=${pathname}`);
    }
  } finally {
    global.fetch = originalFetch;
    process.env.NEXT_PUBLIC_API_BASE_URL = originalBase;
  }
});

test("server API helper rejects non-2xx and malformed JSON responses", async () => {
  const { fetchPublicApi } = require(serverApiModule);
  const originalFetch = global.fetch;

  try {
    global.fetch = async () => ({ ok: false, status: 503 });
    await assert.rejects(fetchPublicApi("user/public-figure"), /HTTP 503/);

    global.fetch = async () => ({ ok: true, status: 200, json: async () => { throw new Error("bad json"); } });
    await assert.rejects(fetchPublicApi("user/public-figure"), /invalid JSON/);
  } finally {
    global.fetch = originalFetch;
  }
});