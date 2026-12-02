const fs = require("node:fs");
const path = require("node:path");

const SUPPORTED_LOCALES = ["fa", "en", "ar", "fr"];
const DEFAULT_LOCALE = "fa";

function getLocaleTranslations(locale) {
  const selectedLocale = SUPPORTED_LOCALES.includes(locale)
    ? locale
    : DEFAULT_LOCALE;
  const translationPath = path.join(
    process.cwd(),
    "public",
    "locales",
    selectedLocale,
    "translation.json",
  );

  try {
    const translations = JSON.parse(fs.readFileSync(translationPath, "utf8"));
    if (!translations || typeof translations !== "object" || Array.isArray(translations)) {
      throw new Error(`Invalid translation object for locale "${selectedLocale}"`);
    }
    return translations;
  } catch (error) {
    throw new Error(
      `Unable to load translations for locale "${selectedLocale}": ${error.message}`,
      { cause: error },
    );
  }
}

module.exports = { DEFAULT_LOCALE, SUPPORTED_LOCALES, getLocaleTranslations };
