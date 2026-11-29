import { buildPageSeo, SEO_LOCALES } from "./siteMetadata.cjs";

const ABOUT_DESCRIPTION = {
  fa: "با شبکه پارسا و کاربرد پردازش زبان طبیعی و یادگیری عمیق در یافتن پرسش‌های دینی مشابه و دسته‌بندی آن‌ها آشنا شوید.",
  en: "Learn how Parsa uses natural language processing and deep learning to identify similar religious questions and organize them.",
  ar: "تعرّف على استخدام بارسا لمعالجة اللغة الطبيعية والتعلّم العميق للعثور على الأسئلة الدينية المتشابهة وتصنيفها.",
};

const SOURCE_DESCRIPTION = {
  fa: "منابع و مراجع دینی پارسا را مرور کنید و پرسش‌ها را بر اساس منبع یا مرجع دنبال کنید.",
  en: "Explore Parsa’s religious sources and references, and browse questions by source or reference.",
  ar: "تصفّح مصادر بارسا ومراجعها الدينية، واعرض الأسئلة بحسب المصدر أو المرجع.",
};

// The filter route keeps its client-only translation gate. This small copy
// table supplies its head before hydration without loading all translation files.
const FILTER_COPY = {
  fa: ["پارسا", "سوالات", "پرسش‌های دینی پارسا را مرور کنید و فهرست را بر اساس منبع، مرجع یا برچسب فیلتر کنید."],
  en: ["Parsa", "Questions", "Browse religious questions on Parsa and narrow the list by source, reference, or tag."],
  ar: ["بارسا", "الأسئلة", "تصفّح الأسئلة الدينية في بارسا وصفِّ القائمة بحسب المصدر أو المرجع أو الوسم."],
};

export function buildFilterPageSeo(locale) {
  if (!SEO_LOCALES.includes(locale)) return null;
  const [siteName, questions, description] = FILTER_COPY[locale];
  return buildPageSeo({
    locale, pathname: "/questions_filter",
    title: `${siteName} | ${questions}`, description, siteName,
  });
}

export function buildPublicPageSeo(locale, pathname, t) {
  const siteName = t("parsa");
  const supported = SEO_LOCALES.includes(locale);
  const pages = {
    "/": {
      title: t("home_parsa_header_title"),
      description: t("footer_parsa_info"),
    },
    "/aboutus": {
      title: `${t("about_page")} ${siteName}`,
      description: ABOUT_DESCRIPTION[locale],
      pageType: "AboutPage",
    },
    "/source_reference": {
      title: `${siteName} | ${t("sources_and_references")}`,
      description: SOURCE_DESCRIPTION[locale],
    },
  };
  if (!supported) {
    const legacyTitleKeys = { "/": "main_page", "/source_reference": "submit_your_question" };
    const legacyTitle = legacyTitleKeys[pathname];
    return { title: legacyTitle ? `${siteName} | ${t(legacyTitle)}` : pages[pathname].title };
  }
  return buildPageSeo({
    locale, pathname, siteName, ...pages[pathname],
  });
}
