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
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { SWRConfig } from "swr";
import { QueryParamProvider } from "use-query-params";
import i18n from "../i18n"; // Assuming i18n.js is in the root directory
import animationData from "../public/animations/loading.json";

import RouteProgressBar from "@/components/base/RouteProgressBar";
import AdminAuthGuard from "@/components/base/adminAuthGuard";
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

  useEffect(() => {
    // Ensure that the i18n language is set to match the Next.js router locale
    if (router.locale && i18n.language !== router.locale) {
      i18n.changeLanguage(router.locale).then(() => {
        setIsLanguageSet(true); // Set language, and enable rendering
      });
    } else {
      setIsLanguageSet(true); // Language is already correct, enable rendering
    }
  }, [router.locale]); // Re-run the effect when locale changes

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then(() => console.log("SW REGISTERED"))
        .catch((err) => console.log("SW ERROR:", err));
    }
  }, []);

  const isLoading = !isLanguageSet || !ready;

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

  if (isLoading) {
    return (
      <>
        {robotsHead}
        <Center h={"100vh"}>
          <Box w="200px" mx="auto">
            <Lottie animationData={animationData} loop={true} />
          </Box>
        </Center>
      </>
    );
  }

  return (
    <>
      {robotsHead}

      <ChakraProvider
        theme={theme}
        toastOptions={{
          defaultOptions: { render: renderToast, position: "top" },
        }}
      >
        <RouteProgressBar />

        <QueryParamProvider
          adapter={Adapter}
          options={{ enableBatching: true }}
        >
          <SWRConfig value={{ fetcher }}>
            <UserProvider>
              <AdminAuthGuard>
                <AppWrapper Component={Component} pageProps={pageProps} />
              </AdminAuthGuard>
            </UserProvider>
          </SWRConfig>
          <Fonts lang={locale || "en"} />
        </QueryParamProvider>
      </ChakraProvider>
    </>
  );
}

export default MyApp;
