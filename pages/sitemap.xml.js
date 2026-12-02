// Sitemap index served at /sitemap.xml.
// Lists the static sitemap + one (or more) question sitemap per locale.
//
// Implemented as a Pages Router page with getServerSideProps (the documented
// pattern for XML endpoints): the response is sent directly, so no HTML,
// _app loading gate, or robots meta is involved.
import { buildSitemapIndexXml } from "@/components/seo/sitemap";

export default function SitemapIndex() {}

export async function getServerSideProps({ res }) {
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  try {
    const xml = await buildSitemapIndexXml();
    const hasEveryQuestionLocale = ["fa", "en", "ar"].every((locale) =>
      xml.includes(`/sitemap-questions/${locale}/`),
    );
    if (!hasEveryQuestionLocale) {
      throw new Error("question sitemap index is missing one or more required locales");
    }
    res.setHeader("Cache-Control", "public, max-age=3600, stale-while-revalidate=86400");
    res.statusCode = 200;
    res.end(xml);
  } catch (err) {
    // Do not serve a partial index as successful XML. A temporary failure
    // with no-store lets crawlers retry without caching incomplete coverage.
    console.error("[sitemap] index failed:", err.message);
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Retry-After", "300");
    res.statusCode = 503;
    res.end("");
  }
  return { props: {} };
}
