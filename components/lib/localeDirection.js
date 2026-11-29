// Locale direction helpers.
//
// The app historically treated only "en" as LTR. French is also LTR, so
// direction checks must be based on an explicit RTL locale list instead of
// assuming every non-English locale is RTL.

export const RTL_LOCALES = ["fa", "ar"];

export function isRtlLocale(locale) {
  return RTL_LOCALES.includes(locale);
}

export function getLocaleDirection(locale) {
  return isRtlLocale(locale) ? "rtl" : "ltr";
}
