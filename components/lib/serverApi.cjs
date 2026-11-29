// Server-only API helper for static generation (Pages Router).
//
// The client uses the Axios instance in components/lib/api.js, whose request
// interceptor reads localStorage. That module can never be used during
// getStaticProps/getServerSideProps, so this helper deliberately uses native
// fetch and sends no authentication headers.
//
// Public endpoints only: no token, no cookies, no browser globals.

const DEFAULT_TIMEOUT_MS = 8000;

function normalizeBaseUrl() {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL;

  if (!base) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL is not defined");
  }

  return `${base.replace(/\/+$/, "")}/api/`;
}

function buildUrl(pathname, params) {
  const base = normalizeBaseUrl();
  const path = String(pathname || "").replace(/^\/+/, "");
  const url = new URL(base + path);

  if (params && typeof params === "object") {
    Object.entries(params).forEach(([key, value]) => {
      if (value === undefined || value === null) return;
      url.searchParams.set(key, String(value));
    });
  }

  return url.toString();
}

async function fetchPublicApi(pathname, options = {}) {
  const { params, timeoutMs = DEFAULT_TIMEOUT_MS, headers = {}, ...rest } =
    options;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  let response;

  try {
    // `method: "GET"` is placed AFTER `...rest` so a caller-supplied `method`
    // (or any other option leaking through the spread) can never override it.
    // This helper is a GET-only public API client.
    response = await fetch(buildUrl(pathname, params), {
      ...rest,
      method: "GET",
      headers: {
        accept: "application/json",
        ...headers,
      },
      signal: controller.signal,
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error(
        `Request to "${pathname}" timed out after ${timeoutMs}ms`,
      );
    }
    throw new Error(`Request to "${pathname}" failed: ${error.message}`, {
      cause: error,
    });
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    throw new Error(
      `Request to "${pathname}" failed with HTTP ${response.status}`,
    );
  }

  try {
    return await response.json();
  } catch (error) {
    throw new Error(`Request to "${pathname}" returned invalid JSON`, {
      cause: error,
    });
  }
}

module.exports = { DEFAULT_TIMEOUT_MS, fetchPublicApi };
