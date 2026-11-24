// Static indexable pages sitemap served at /sitemap-static.xml.
// Built entirely locally (no backend calls) so it is always available,
// even if the Python API is down.
import { buildStaticSitemapXml } from "@/components/seo/sitemap";

export default function SitemapStatic() {}

export async function getServerSideProps({ res }) {
  res.setHeader("Cache-Control", "public, max-age=3600, stale-while-revalidate=86400");
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.statusCode = 200;
  res.end(buildStaticSitemapXml());
  return { props: {} };
}
