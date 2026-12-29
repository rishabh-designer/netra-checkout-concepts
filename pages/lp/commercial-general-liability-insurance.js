import React, { useContext, useEffect, useRef } from "react";
import Head from "next/head";
import dynamic from "next/dynamic";

import LPHeader from "@/component/v4/LandingPageElements/LPHeader";
import Footer from "@/component/v3/Footer";
import LPProductBannerSection from "@/component/v4/LandingPageElements/LPProductBannerSection";
import WhyNeedSection from "@/component/v4/LandingPageElements/WhyNeedSection";
import TestimonialSection from "@/component/v4/TestimonialSection";
import WhyRightSection from "@/component/v4/LandingPageElements/WhyRightSection";
const ProductFaqSection = dynamic(
  () => import("@/component/v3/ProductElements/ProductFaqSection"),
  { ssr: true }
);

import { CGLWhyNeedContent } from "@/staticData/lp/whyNeedContent";

import { getProductDetailsWithImmediatePurchase } from "@/services/productService";
import StateContext from "@/StateContext";
import L1QuestionContext from "@/ContextAPI/L1Question";
import BimaNetraBannerSection from "@/component/v4/Homepage/BimaNetraBannerSection";

export async function getStaticProps() {
  const productDetails = await getProductDetailsWithImmediatePurchase("CGL");

  return {
    revalidate: 3600,
    props: {
      faqProduct: productDetails.productMeta.faq || [],
      productDetails: productDetails,
    },
  };
}

export default function CGLLP({ productDetails, faqProduct }) {
  const footerRef = useRef(null);
  const productTitle = "Commercial General Liability Insurance";

  const bannerProps = {
    icon: productDetails.image,
    title: productTitle,
    content: "Commercial General Liability (CGL) Insurance protects your business if a third party gets injured or their property is damaged due to your business activities. It covers legal fees, medical costs, and compensation you are legally required to pay.",
    description: productDetails.description,
    items: [
      { text: "Compensation for Third-Party Bodily Injuries" },
      { text: "Third-Party Property Damage Covered" },
      { text: "Cost of Personal Or Advertising Injuries Covered" },
    ],
    cover: "25 Lakh",
    startingPrice: "3,000",
    immediatePurchase: true,
    showBadge: true
  };

  const { setCurrentProductId, setCurrentProduct } = useContext(StateContext);
  const { getL1QuestionsByProductIdAPI } = useContext(L1QuestionContext);

  useEffect(() => {
    setCurrentProductId(productDetails.id);
    setCurrentProduct(productDetails);
    getL1QuestionsByProductIdAPI(productDetails?.id);
  }, []);

  return (
    <>
      <Head>
        <title>Commercial General Liability Insurance | Buy CGL Policy Online</title>
        <meta name="robots" content="noindex, nofollow" />
        <meta
          name="description"
          content="Commercial General Liability (CGL) Insurance protects your business from third-party claims, bodily injury, and property damage risks. Get quotes or buy online now!"
        />
        <link
          rel="canonical"
          href="https://www.bimakavach.com/lp/commercial-general-liability-insurance/"
        />
      </Head>
      <LPHeader />
      <LPProductBannerSection footerRef={footerRef} {...bannerProps} />
      <WhyNeedSection heading="Commercial General Liability Insurance" content={CGLWhyNeedContent} />
      <TestimonialSection />
      <WhyRightSection />
      <ProductFaqSection faqProduct={faqProduct} />
      <BimaNetraBannerSection />
      <Footer ref={footerRef} />
    </>
  );
}
