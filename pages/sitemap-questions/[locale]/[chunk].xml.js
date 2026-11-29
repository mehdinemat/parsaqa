// Question sitemap chunks served at /sitemap-questions/{locale}/{n}.xml
// (dynamic segments: [locale] and [chunk]).
//
// Each chunk holds at most 50,000 question URLs for one locale, taken from
// the public question API. See components/seo/sitemap.js for the data model
// and fallback behavior.
import { buildQuestionChunkXml, LOCALES } from "@/components/seo/sitemap";

const EMPTY_URLSET =
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  "</urlset>";

export default function SitemapQuestionsChunk() {}

export async function getServerSideProps({ res, query }) {
  res.setHeader("Content-Type", "application/xml; charset=utf-8");

  const { locale, chunk } = query;
  // The dynamic file is named [chunk].xml.js, so Next may hand us the chunk
  // with the literal ".xml" suffix included ("1.xml"). Normalize it.
  const n = Number(String(chunk).replace(/\.xml$/i, ""));

  if (!LOCALES.includes(locale) || !Number.isInteger(n) || n < 1) {
    res.setHeader("Cache-Control", "no-store");
    res.statusCode = 404;
    res.end(EMPTY_URLSET);
    return { props: {} };
  }

  try {
    const { xml } = await buildQuestionChunkXml(locale, n);
    res.setHeader("Cache-Control", "public, max-age=3600, stale-while-revalidate=86400");
    res.statusCode = 200;
    res.end(xml);
  } catch (err) {
    // err.status is set for bad input (404); anything else is a backend
    // failure (500) so crawlers retry instead of caching empty data.
    const status = Number.isInteger(err.status) ? err.status : 500;
    console.error(`[sitemap] /sitemap-questions/${locale}/${chunk}:`, err.message);
    res.setHeader("Cache-Control", "no-store");
    res.statusCode = status;
    res.end(EMPTY_URLSET);
  }
  return { props: {} };
}
