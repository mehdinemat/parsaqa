import { useRouter } from "next/router";

// زبان‌هایی که در منوی تغییر زبان نمایش داده می‌شوند (ترتیب نمایش همین است)
export const LOCALE_OPTIONS = [
  { code: "en", labelKey: "header_english" },
  { code: "ar", labelKey: "header_arabic" },
  { code: "fa", labelKey: "header_persian" },
];

const DEFAULT_LABEL_KEY = "header_persian";

/**
 * مسیر جاری را بدون پیشوند زبان برمی‌گرداند.
 * از window.location خوانده می‌شود (نه router.asPath) چون بعضی صفحه‌ها
 * مثل صفحه چت با window.history.replaceState آدرس را عوض می‌کنند و
 * router.asPath در آن حالت به‌روز نیست و کوئری‌ها از دست می‌رود.
 */
const getCurrentPath = (locale, fallback) => {
  if (typeof window === "undefined") return fallback || "/";

  const { pathname, search, hash } = window.location;
  const prefix = `/${locale}`;

  const pathWithoutLocale =
    locale && (pathname === prefix || pathname.startsWith(`${prefix}/`))
      ? pathname.slice(prefix.length) || "/"
      : pathname;

  return `${pathWithoutLocale}${search}${hash}`;
};

const useLocaleSwitch = () => {
  const router = useRouter();
  const { locale, asPath } = router;

  /**
   * تغییر زبان بدون خروج از صفحه‌ی جاری.
   * Next خودش پیشوند زبان را به مسیر اضافه می‌کند، پس مسیر باید بدون
   * پیشوند زبان پاس داده شود.
   */
  const changeLocale = (nextLocale) => {
    if (!nextLocale || nextLocale === locale) return;

    const target = getCurrentPath(locale, asPath);

    router.push(target, target, { locale: nextLocale, scroll: false });
  };

  const currentLocaleLabelKey =
    LOCALE_OPTIONS.find((option) => option.code === locale)?.labelKey ||
    DEFAULT_LABEL_KEY;

  return {
    locale,
    localeOptions: LOCALE_OPTIONS,
    currentLocaleLabelKey,
    changeLocale,
  };
};

export default useLocaleSwitch;
