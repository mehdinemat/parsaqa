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

// پاسخ‌های api ادمین: آرایه other_content با lang.name برای هر زبان
// متن زبان جاری → متن اصلی (is_origin) → فیلد خام
export const pickAdminText = (obj, locale, rawField = "content") => {
  if (!obj) return "";
  const contents = obj?.other_content || obj?.other_contents || [];
  const local =
    contents.find((c) => c?.lang?.name === locale)?.text ||
    contents.find((c) => c?.lang?.name === locale)?.summary;
  const origin = contents.find((c) => c?.is_origin)?.text;
  return local || origin || obj?.[rawField] || obj?.title || obj?.content || "";
};

// مراجع (source) پاسخ/پرسش: فعلاً فیلد تک‌ماندر source، در صورتی که
// بعداً آرایه sources برگردانده شود بدون تغییر کار می‌کند
export const getReferences = (obj) => {
  if (!obj) return [];
  if (Array.isArray(obj.sources)) return obj.sources;
  if (obj.source) return [obj.source];
  return [];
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
