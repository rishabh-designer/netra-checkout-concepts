import React, { useContext, useEffect, useRef } from "react";
import Head from "next/head";
import dynamic from "next/dynamic";

import { getProductDetailsWithImmediatePurchase } from "@/services/productService";
import StateContext from "@/StateContext";
import L1QuestionContext from "@/ContextAPI/L1Question";

import Footer from "@/component/v3/Footer";
import LPProductBannerSection from "@/component/v4/LandingPageElements/LPProductBannerSection";
import WhyNeedSection from "@/component/v4/LandingPageElements/WhyNeedSection";
import WhyRightSection from "@/component/v4/LandingPageElements/WhyRightSection";
import TestimonialSection from "@/component/v4/TestimonialSection";
const ProductFaqSection = dynamic(
  () => import("@/component/v3/ProductElements/ProductFaqSection"),
  { ssr: true }
);

import { WCWhyNeedContent } from "@/staticData/lp/whyNeedContent";
import LPHeader from "@/component/v4/LandingPageElements/LPHeader";
import BimaNetraBannerSection from "@/component/v4/Homepage/BimaNetraBannerSection";

export async function getStaticProps() {
  const productDetails = await getProductDetailsWithImmediatePurchase("WC");

  return {
    revalidate: 3600,
    props: {
      faqProduct: productDetails.productMeta.faq || [],
      productDetails: productDetails,
    },
  };
}

export default function WCLP({ productDetails, faqProduct }) {
  const footerRef = useRef(null);
  const productTitle = "Workmens Compensation Insurance";

  const bannerProps = {
    icon: productDetails.image,
    title: productTitle,
    content: "A Workmen Compensation Insurance or WC policy protects employers if a worker faces injury, disability, or death at work. It covers medical costs, wage loss, and legal claims, making it essential insurance for labour workers and employee protection.",
    description: productDetails.description,
    items: [
      { text: "Covers Legally Required Workmen's Compensation" },
      { text: "Legal Expenses Covered" },
      { text: "Compensation for Death of Employee" },
    ],
    cover: "15 Lakh",
    startingPrice: "1,200",
    showBadge: true,
    isEmailOptional: true,
    immediatePurchase: true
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
        <title>Workmen Compensation Insurance | Buy WC Policy Online</title>
        <meta name="robots" content="noindex, nofollow" />
        <meta
          name="description"
          content="Workmen's Compensation Insurance protects employers from workplace injury claims while providing financial support for injured employees. Get quotes or buy online now!"
        />
        <link
          rel="canonical"
          href="https://www.bimakavach.com/lp/directors-and-officers-insurance/"
        />
      </Head>
      <LPHeader />
      <LPProductBannerSection footerRef={footerRef} {...bannerProps} />
      <WhyNeedSection heading="Workmen Compensation Insurance" content={WCWhyNeedContent} />
      <TestimonialSection />
      <WhyRightSection />
      <ProductFaqSection faqProduct={faqProduct} />
      <BimaNetraBannerSection />
      <Footer ref={footerRef} />
    </>
  );
}
