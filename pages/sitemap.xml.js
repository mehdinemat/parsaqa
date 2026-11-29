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
    res.setHeader("Cache-Control", "public, max-age=3600, stale-while-revalidate=86400");
    res.statusCode = 200;
    res.end(xml);
  } catch (err) {
    // Even a total failure must not emit malformed XML: return a valid
    // index containing only the locally-built static sitemap.
    console.error("[sitemap] index failed:", err.message);
    res.setHeader("Cache-Control", "no-store");
    res.statusCode = 500;
    res.end(
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
        '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
        "  <sitemap>\n    <loc>https://parsaqa.com/sitemap-static.xml</loc>\n  </sitemap>\n" +
        "</sitemapindex>",
    );
  }
  return { props: {} };
}
