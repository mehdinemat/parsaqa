import Head from "next/head";

export default function PageSeo({ seo }) {
  if (!seo) return null;
  const { openGraph, twitter } = seo;
  return (
    <Head>
      <title>{seo.title}</title>
      {seo.description && <meta name="description" content={seo.description} />}
      {seo.canonical && <link rel="canonical" href={seo.canonical} />}
      {seo.alternates?.map(({ hreflang, href }) => (
        <link key={hreflang} rel="alternate" hrefLang={hreflang} href={href} />
      ))}
      {openGraph && (
        <>
          <meta property="og:title" content={openGraph.title} />
          <meta property="og:description" content={openGraph.description} />
          <meta property="og:url" content={openGraph.url} />
          <meta property="og:type" content={openGraph.type} />
          <meta property="og:site_name" content={openGraph.siteName} />
          <meta property="og:locale" content={openGraph.locale} />
          {openGraph.alternateLocale.map((locale) => (
            <meta key={locale} property="og:locale:alternate" content={locale} />
          ))}
          <meta property="og:image" content={openGraph.image.url} />
          <meta property="og:image:width" content={openGraph.image.width} />
          <meta property="og:image:height" content={openGraph.image.height} />
          <meta property="og:image:alt" content={openGraph.image.alt} />
        </>
      )}
      {twitter && (
        <>
          <meta name="twitter:card" content={twitter.card} />
          <meta name="twitter:title" content={twitter.title} />
          <meta name="twitter:description" content={twitter.description} />
          <meta name="twitter:image" content={twitter.image} />
          <meta name="twitter:image:alt" content={twitter.imageAlt} />
        </>
      )}
      {seo.jsonLd && (
        <script
          key="page-jsonld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: seo.jsonLd }}
        />
      )}
    </Head>
  );
}
