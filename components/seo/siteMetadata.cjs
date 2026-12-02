const { buildDescription } = require("./metaText.cjs");

const SITE_ORIGIN = "https://parsaqa.com";
const SEO_LOCALES = ["fa", "en", "ar"];
const OG_LOCALES = { fa: "fa_IR", en: "en_US", ar: "ar_AR" };
const IMAGE = {
  url: `${SITE_ORIGIN}/parsaxl.png`,
  width: 1401,
  height: 573,
};

function localeUrl(locale, path) {
  const pathname = path.split(/[?#]/, 1)[0].replace(/^\/+|\/+$/g, "");
  const prefix = locale === "fa" ? "" : `/${locale}`;
  return `${SITE_ORIGIN}${prefix}${pathname ? `/${pathname}` : prefix ? "" : "/"}`;
}

function buildAlternates(pathname, locales = SEO_LOCALES) {
  const available = SEO_LOCALES.filter((locale) => locales.includes(locale));
  const alternates = available.map((hreflang) => ({
    hreflang,
    href: localeUrl(hreflang, pathname),
  }));
  if (alternates.length) {
    alternates.push({ hreflang: "x-default", href: alternates[0].href });
  }
  return alternates;
}

function buildWebPageJsonLd({
  canonical, inLanguage, title, description, siteName,
  pageType = "WebPage", organizationDescription,
}) {
  const root = localeUrl("fa", "/");
  const organization = `${root}#organization`;
  const website = `${root}#website`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": organization,
        name: siteName,
        url: root,
        logo: { "@type": "ImageObject", ...IMAGE },
        description: organizationDescription || undefined,
      },
      {
        "@type": "WebSite",
        "@id": website,
        name: siteName,
        url: root,
        publisher: { "@id": organization },
      },
      {
        "@type": pageType,
        "@id": `${canonical}#webpage`,
        url: canonical,
        name: title,
        description: description || undefined,
        inLanguage,
        isPartOf: { "@id": website },
      },
    ],
  };
}

function serializeJsonLd(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

function buildPageSeo({
  locale, pathname, title, description, descriptionFallback, siteName,
  canonicalLocale = locale, alternateLocales = SEO_LOCALES,
  pageType, organizationDescription,
}) {
  const canonical = localeUrl(canonicalLocale, pathname);
  const plainDescription = buildDescription(description, descriptionFallback);
  const image = { ...IMAGE, alt: siteName };
  return {
    title,
    description: plainDescription,
    canonical,
    alternates: buildAlternates(pathname, alternateLocales),
    openGraph: {
      title, description: plainDescription, url: canonical, type: "website",
      siteName, locale: OG_LOCALES[locale],
      alternateLocale: SEO_LOCALES.filter(
        (other) => other !== locale && alternateLocales.includes(other),
      ).map((other) => OG_LOCALES[other]),
      image,
    },
    twitter: {
      card: "summary_large_image", title, description: plainDescription,
      image: image.url, imageAlt: image.alt,
    },
    jsonLd: locale === canonicalLocale
      ? serializeJsonLd(buildWebPageJsonLd({
          canonical, inLanguage: locale, title, description: plainDescription,
          siteName, pageType, organizationDescription,
        }))
      : undefined,
  };
}

module.exports = {
  SITE_ORIGIN, SEO_LOCALES, localeUrl, buildAlternates,
  buildWebPageJsonLd, serializeJsonLd, buildPageSeo,
};
