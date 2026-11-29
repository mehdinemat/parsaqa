const i18next = require("i18next");

// Builds a request/page-scoped i18next instance. Never reuse the global i18n
// singleton for server rendering: parallel static generation for different
// locales would mutate shared language state.
//
// Resources are passed in (rather than loaded through i18next-http-backend) and
// initImmediate is disabled, so `t()` is usable during the same render.
//
// `initReactI18next` is intentionally NOT attached to the instance: in
// react-i18next that plugin calls `setI18n(instance)` and therefore replaces
// the library-wide default instance. `I18nextProvider` supplies the instance
// to the page tree through React context, so the global default must remain
// unchanged for the rest of the app.
function createLocaleI18n(locale, resources) {
  const instance = i18next.createInstance();

  instance.init({
    lng: locale,
    fallbackLng: false,
    supportedLngs: [locale],
    resources: {
      [locale]: { translation: resources },
    },
    interpolation: { escapeValue: false },
    initImmediate: false,
    react: { useSuspense: false },
  });

  return instance;
}

module.exports = { createLocaleI18n };
