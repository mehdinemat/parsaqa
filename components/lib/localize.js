export const SUPPORTED_LOCALES = ["fa", "en", "ar"];

const normalizeLocale = (locale, fallback = "fa") =>
  SUPPORTED_LOCALES.includes(locale) ? locale : fallback;

// فیلدهای تخت پیشونددار مثل fa_source_name / en_source_name / ar_source_name
// ابتدا زبان جاری، سپس fallback (پیش‌فرض fa)، در نهایت فیلد بدون پیشوند
export const pickLocalizedField = (obj, baseField, locale, fallback = "fa") => {
  if (!obj) return "";
  const lang = normalizeLocale(locale, fallback);
  return (
    obj[`${lang}_${baseField}`] ||
    obj[`${fallback}_${baseField}`] ||
    obj[baseField] ||
    ""
  );
};

// متن‌هایی که ممکن است در other_contents با کلید lang__name باشند
// (مثل title / content) یا به‌صورت فیلد پیشونددار/بدون پیشوند برگردند
export const pickLocalizedText = (obj, baseField, locale, fallback = "fa") => {
  if (!obj) return "";
  const lang = normalizeLocale(locale, fallback);
  const fromOtherContents = obj?.other_contents?.find(
    (item) => item?.lang__name === lang,
  )?.text;
  return (
    fromOtherContents ||
    obj[`${lang}_${baseField}`] ||
    obj[`${fallback}_${baseField}`] ||
    obj[baseField] ||
    ""
  );
};
