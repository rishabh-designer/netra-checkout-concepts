import Head from "next/head";

import "@/assets/css/global1.css";
import "@/assets/css/global2.css";
import "@/assets/css/base.css";
import "@/assets/css/custom.css";
import "@/public/headingfont/stylesheet.css";
import "@/public/headingfont/inter/inter.css"; // react-select-search inter.css (manual import for long cache time)
import "@/public/instrumentserif/stylesheet.css";
import "@/assets/css/instrument-serif.css";
import "@/assets/css/v4-font.css";
import "@/assets/css/icons.css";
import "@/assets/css/select-dropdown.css";
import "@/assets/css/product-select-dropdown.css";
import "@/assets/css/datepicker.css";
import "@/assets/css/select-checkbox-dropdown.css";
import "@/assets/css/floating-form-input.css";
import "@/assets/css/tooltip.css";
import "@/assets/css/v3-custom.css";
import "@/assets/css/v4-custom.css";
import "@/assets/css/responsive.css";
import "@/assets/css/responsiveFrontend.css";
import "react-toastify/dist/ReactToastify.css";

import { StateProvider } from "../StateContext";
import { ToastContainer } from "react-toastify";
import { Buffer } from "buffer";
import { useEffect } from "react";
import { useRouter } from "next/router";
import { TourProvider } from "@reactour/tour";
import { Badge, Close, steps, Content, Navigation } from "@/staticData/steps";
import {
  initializationGTA,
  initializationLeadTracker,
} from "@/utils/initialization";
import { useFadeInOnScroll } from "@/hooks/useFadeInOnScroll";
import { L1StateProvider } from "@/ContextAPI/L1Question";
import { PurchaseFlowProvider } from "@/ContextAPI/PurchaseFlowContext";
import { DashboardProvider } from "@/ContextAPI/DashboardContext";
import DashboardAuthGate from "@/component/auth/DashboardAuthGate";
import LoginModal from "@/component/v4/Modal/LoginModal";
import { initMixpanel } from "@/utils/analytics/mixpanel";
import WebPageJsonLd from "@/component/v4/WebPageJsonLd";
import { PRODUCT_ROUTE_BY_SHORT_NAME } from "@/config/productRoutes";

global.Buffer = Buffer;

export default function App({ Component, pageProps }) {
  const router = useRouter();
  useFadeInOnScroll();

  useEffect(() => {
    initializationGTA();
    initializationLeadTracker();
  }, []);

  useEffect(() => {
    initMixpanel();
  }, []);

  const isProtectedDashboardRoute =
    router.pathname.startsWith("/dashboard") &&
    !router.pathname.startsWith("/dashboard/login") &&
    !router.pathname.startsWith("/dashboard/otp");

  const mainProductRoutes = new Set([
    ...Object.values(PRODUCT_ROUTE_BY_SHORT_NAME).map((path) =>
      path.replace(/\/$/, "")
    ),
    "/errors-and-omissions-insurance",
  ]);
  // BimaNetra product pages are rewritten to /netra-ui/product/<route>; map back to the real URL.
  const toProductUrl = (path) => path.replace(/^\/netra-ui\/product(?=\/)/, "");
  const productPath = toProductUrl(router.pathname);
  const seoPage = pageProps.category
    ? pageProps.category
    : mainProductRoutes.has(productPath)
      ? pageProps.productDetails
      : null;
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://www.bimakavach.com"
  ).replace(/\/$/, "");
  const routePath = toProductUrl(router.asPath.split(/[?#]/)[0]);
  const pageUrl = pageProps.canonicalUrl
    ? pageProps.canonicalUrl
    : seoPage
      ? `${siteUrl}${routePath.endsWith("/") ? routePath : `${routePath}/`}`
      : null;

  useEffect(() => {
    initMixpanel();
  }, []);

  return (
    <StateProvider>
      <DashboardProvider>
        <L1StateProvider>
          <PurchaseFlowProvider>
          <Head>
            <title>
              BimaKavach - Comprehensive Business Insurance Solutions
            </title>
            {/* <meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no" />
            <meta
              name="viewport"
              content="width=device-width, initial-scale=1, maximum-scale=1"
            /> */}
            <meta name="viewport" content="width=device-width, initial-scale=1" />
            <link rel="preconnect" href="https://images.bimakavach.com" />
            <meta
              name="facebook-domain-verification"
              content="d5tm33wm098xzqg6nscrnghca3ikxq"
            />
            {seoPage && (
              <meta
                name="robots"
                content={seoPage.productMeta?.noIndex ? "noindex" : "index"}
              />
            )}
          </Head>
          {seoPage && <WebPageJsonLd page={seoPage} pageUrl={pageUrl} />}
          <ToastContainer
            position="top-right"
            autoClose={5000}
            newestOnTop={false}
            closeOnClick
            pauseOnHover
            style={{
              width: "400px",
              height: "100px",
            }}
          />
          <TourProvider
            steps={steps}
            components={{ Close, Badge, Content, Navigation }}
            disableInteraction={true}
            disableFocusLock={true}
          >
            <main id="main-content">
              {isProtectedDashboardRoute ? (
                <DashboardAuthGate label="Checking your session...">
                  <Component {...pageProps} />
                </DashboardAuthGate>
              ) : (
                <Component {...pageProps} />
              )}
            </main>
          </TourProvider>
          <LoginModal />
          </PurchaseFlowProvider>
        </L1StateProvider>
      </DashboardProvider>
    </StateProvider>
  );
}
