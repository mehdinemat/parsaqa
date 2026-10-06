import { Global } from "@emotion/react";
import NProgress from "nprogress";
import { useRouter } from "next/router";
import { useEffect, useRef } from "react";

const START_DELAY = 120;

const PROGRESS_COLORS = {
  home: {
    color: "#29CCCC",
    shadowSoft: "rgba(41, 204, 204, 0.75)",
    shadowStrong: "rgba(41, 204, 204, 0.95)",
  },

  default: {
    color: "#3646B3",
    shadowSoft: "rgba(54, 70, 179, 0.65)",
    shadowStrong: "rgba(54, 70, 179, 0.9)",
  },
};

const RTL_LOCALES = ["fa", "ar"];

const progressStyles = {
  "#route-progress-root": {
    position: "fixed",
    top: 0,
    left: 0,
    zIndex: 11000,

    width: "100%",
    height: "3px",

    pointerEvents: "none",
    transformOrigin: "center",
  },

  /*
   * NProgress حرکت خود را از چپ به راست محاسبه می‌کند.
   * در زبان‌های RTL کل container را mirror می‌کنیم تا جهت حرکت برعکس شود.
   */
  '#route-progress-root[data-direction="rtl"]': {
    transform: "scaleX(-1)",
  },

  '#route-progress-root[data-direction="ltr"]': {
    transform: "none",
  },

  "#route-progress-root #nprogress": {
    pointerEvents: "none",
  },

  "#route-progress-root #nprogress .bar": {
    position: "absolute",
    top: 0,
    left: 0,

    width: "100%",
    height: "3px",

    background: "var(--route-progress-color)",

    boxShadow: [
      "0 0 8px var(--route-progress-shadow-soft)",
      "0 0 3px var(--route-progress-shadow-strong)",
    ].join(","),
  },

  "#route-progress-root #nprogress .peg": {
    position: "absolute",
    right: 0,

    display: "block",
    width: "100px",
    height: "100%",

    opacity: 1,

    boxShadow: [
      "0 0 10px var(--route-progress-shadow-strong)",
      "0 0 5px var(--route-progress-color)",
    ].join(","),

    transform: "rotate(2deg) translate(0, -1px)",
  },

  "#route-progress-root #nprogress .spinner": {
    display: "none",
  },

  "@media (prefers-reduced-motion: reduce)": {
    "#route-progress-root #nprogress .bar, #route-progress-root #nprogress .peg":
      {
        transitionDuration: "0.01ms !important",
      },
  },
};

export default function RouteProgressBar() {
  const router = useRouter();
  const startTimerRef = useRef(null);

  const locale = router.locale || "fa";
  const direction = RTL_LOCALES.includes(locale) ? "rtl" : "ltr";

  const isHomePage = router.pathname === "/";

  const progressColors = isHomePage
    ? PROGRESS_COLORS.home
    : PROGRESS_COLORS.default;

  useEffect(() => {
    NProgress.configure({
      parent: "#route-progress-root",
      minimum: 0.08,
      easing: "ease",
      speed: 250,
      trickle: true,
      trickleSpeed: 180,
      showSpinner: false,
    });

    const clearStartTimer = () => {
      if (!startTimerRef.current) return;

      clearTimeout(startTimerRef.current);
      startTimerRef.current = null;
    };

    const handleRouteChangeStart = (url, { shallow } = {}) => {
      // تغییرات shallow مربوط به فیلترها و Query String
      // نباید نوار Loading سراسری را فعال کنند.
      if (shallow) return;

      clearStartTimer();

      startTimerRef.current = setTimeout(() => {
        NProgress.start();
        startTimerRef.current = null;
      }, START_DELAY);
    };

    const handleRouteChangeEnd = () => {
      clearStartTimer();
      NProgress.done();
    };

    router.events.on("routeChangeStart", handleRouteChangeStart);
    router.events.on("routeChangeComplete", handleRouteChangeEnd);
    router.events.on("routeChangeError", handleRouteChangeEnd);

    return () => {
      clearStartTimer();

      router.events.off("routeChangeStart", handleRouteChangeStart);
      router.events.off("routeChangeComplete", handleRouteChangeEnd);
      router.events.off("routeChangeError", handleRouteChangeEnd);

      NProgress.remove();
    };
  }, [router.events]);

  return (
    <>
      <Global styles={progressStyles} />

      <div
        id="route-progress-root"
        data-direction={direction}
        aria-hidden="true"
        style={{
          "--route-progress-color": progressColors.color,
          "--route-progress-shadow-soft": progressColors.shadowSoft,
          "--route-progress-shadow-strong": progressColors.shadowStrong,
        }}
      />
    </>
  );
}
