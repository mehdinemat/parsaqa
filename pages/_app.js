import PageSeo from "@/components/seo/PageSeo";
import { buildFilterPageSeo } from "@/components/seo/publicPageMetadata";
// pages/_app.js
import { Fonts } from "@/components/base/global";
import { fetcher, useAxiosInterceptors } from "@/components/lib/api";
import { getTheme } from "@/components/theme";
import { renderToast } from "@/components/toast";
import { UserProvider } from "@/context/UserContext";
import { Box, Center, ChakraProvider, useToast } from "@chakra-ui/react";
import { NextAdapter } from "next-query-params";
import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import { useEffect, useMemo, useState } from "react";
import { I18nextProvider, useTranslation } from "react-i18next";
import { SWRConfig } from "swr";
import { QueryParamProvider } from "use-query-params";
import { createLocaleI18n } from "../components/lib/localeI18n.cjs";
import i18n from "../i18n"; // Assuming i18n.js is in the root directory
import animationData from "../public/animations/loading.json";

import RouteProgressBar from "@/components/base/RouteProgressBar";
import AdminAuthGuard from "@/components/base/adminAuthGuard";
import { getLocaleDirection } from "@/components/lib/localeDirection";
import { isNoindexRoute } from "@/components/seo/routePolicy";

import Head from "next/head";

import "../styles/globals.css";
const Lottie = dynamic(() => import("lottie-react"), {
  ssr: false,
});
const AppWrapper = ({ Component, pageProps }) => {
  const toast = useToast();
  useAxiosInterceptors((options) => toast(options));
  return <Component {...pageProps} />;
};
const Adapter = (props) => <NextAdapter {...props} shallow={true} />;

function MyApp({ Component, pageProps }) {
  const router = useRouter();
  const { ready } = useTranslation();
  const { locale } = router;
  const theme = getTheme(locale || "en");

  const [isLanguageSet, setIsLanguageSet] = useState(false);

  // Pages that opt into SSR supply their own locale resources from
  // getStaticProps. Those resources are identical on the server and on the
  // first client render, so the page can render immediately without waiting
  // for the global HTTP-backed i18n instance. A page-scoped instance avoids
  // locale leakage between static renders.
  const ssrLocale = pageProps?.ssrLocale;
  const ssrTranslations = pageProps?.ssrTranslations;
  const hasSsrTranslations = Boolean(ssrTranslations);

  const pageI18n = useMemo(
    () =>
      hasSsrTranslations
        ? createLocaleI18n(ssrLocale, ssrTranslations)
        : null,
    [hasSsrTranslations, ssrLocale, ssrTranslations],
  );

useEffect(() => {
  let active = true;

  const syncLanguage = async () => {
    try {
      if (router.locale && i18n.language !== router.locale) {
        await i18n.changeLanguage(router.locale);
      }
    } catch (error) {
      console.error("Failed to change language:", error);
    } finally {
      if (active) {
        setIsLanguageSet(true);
      }
    }
  };

  syncLanguage();

  return () => {
    active = false;
  };
}, [router.locale]);

  // `_document` only runs on the server, so client-side locale switches must
  // update the html/body direction themselves. This keeps RTL/LTR correct
  // after router.push({ locale }) without affecting the initial render.
  useEffect(() => {
    if (typeof document === "undefined") return;
    const direction = getLocaleDirection(router.locale || "fa");
    document.documentElement.lang = router.locale || "fa";
    document.documentElement.dir = direction;
    document.body.dir = direction;
  }, [router.locale]);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then(() => console.log("SW REGISTERED"))
        .catch((err) => console.log("SW ERROR:", err));
    }
  }, []);

  // SSR pages render real content immediately; legacy routes keep the
  // existing client-only loading gate.
  const isLoading =
    !hasSsrTranslations && (!isLanguageSet || !ready);

  // Route-based indexing policy (centralized in components/seo/routePolicy.js):
  // public pages render without any robots meta, private pages render
  // "noindex, nofollow". Emitted in both render branches so the directive is
  // present in the initial server-rendered HTML of private routes.
  const robotsHead = isNoindexRoute(router.pathname) ? (
    <Head>
      <meta name="robots" content="noindex, nofollow" />
      <meta name="googlebot" content="noindex, nofollow" />
    </Head>
  ) : null;

  const filterHead = router.pathname === "/questions_filter"
    ? <PageSeo seo={buildFilterPageSeo(locale)} />
    : null;

  if (isLoading) {
    return (
      <>
        {robotsHead}
        {filterHead}
        <Center h={"100vh"}>
          <Box w="200px" mx="auto">
            <Lottie animationData={animationData} loop={true} />
          </Box>
        </Center>
      </>
    );
  }

  const appContent = (
    <ChakraProvider
      theme={theme}
      toastOptions={{
        defaultOptions: { render: renderToast, position: "top" },
      }}
    >
      <RouteProgressBar />

      <QueryParamProvider adapter={Adapter} options={{ enableBatching: true }}>
        {/* `fallback` seeds the SWR cache with server-fetched data for SSR
            pages (pageProps.ssrFallback, keyed by the exact client SWR keys).
            Non-SSR pages pass undefined, which is a no-op for SWR. */}
        <SWRConfig value={{ fetcher, fallback: pageProps?.ssrFallback }}>
          <UserProvider>
            <AdminAuthGuard>
              <AppWrapper Component={Component} pageProps={pageProps} />
            </AdminAuthGuard>
          </UserProvider>
        </SWRConfig>
        <Fonts lang={locale || "en"} />
      </QueryParamProvider>
    </ChakraProvider>
  );

  return (
    <>
      {robotsHead}
      {filterHead}

      {pageI18n ? (
        <I18nextProvider i18n={pageI18n} key={ssrLocale}>
          {appContent}
        </I18nextProvider>
      ) : (
        appContent
      )}
    </>
  );
}

export default MyApp;
