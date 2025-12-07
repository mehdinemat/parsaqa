/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  // i18n MUST stay simple & top-level
  i18n: {
    locales: ["fa", "en", "fr", "ar"],
    defaultLocale: "fa",
    localeDetection: false,
  },
};

export default nextConfig;
