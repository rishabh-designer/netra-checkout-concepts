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

import { ENOWhyNeedContent } from "@/staticData/lp/whyNeedContent";

import { getProductDetailsWithImmediatePurchase } from "@/services/productService";
import StateContext from "@/StateContext";
import L1QuestionContext from "@/ContextAPI/L1Question";

export async function getStaticProps() {
  const productDetails = await getProductDetailsWithImmediatePurchase("E&O");

  return {
    revalidate: 3600,
    props: {
      faqProduct: productDetails.productMeta.faq || [],
      productDetails: productDetails,
    },
  };
}

export default function EAndOLP({ productDetails, faqProduct }) {
  const footerRef = useRef(null);
  const productTitle = "Errors and Omissions Insurance";

  const bannerProps = {
    icon: productDetails.image,
    title: productTitle,
    content: "Professional Indemnity Insurance (PII), also known as Errors & Omissions Insurance (E&O), protects company professionals against claims arising from errors, omissions, or negligent advice. It covers legal defence costs and compensation for financial losses suffered by clients.",
    description: productDetails.description,
    items: [
      { text: "Legal and Defence Cost Covered" },
      { text: "Data Recovery Cost Covered" },
      { text: "PR Reputation Support" },
    ],
    cover: "25 Lakh",
    immediatePurchase: true,
    startingPrice: "10,000"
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
        <title>Errors And Omissions Insurance | Buy E&O Insurance Policy Online</title>
        <meta name="robots" content="noindex, nofollow" />
        <meta
          name="description"
          content="Errors and Omissions (E&O) Insurance protects your business from negligence claims and costly mistakes in professional services. Get quotes or buy online now!"
        />
        <link
          rel="canonical"
          href="https://www.bimakavach.com/lp/errors-and-omissions-insurance/"
        />
      </Head>
      <LPHeader />
      <LPProductBannerSection footerRef={footerRef} {...bannerProps} />
      <WhyNeedSection heading="Errors and Omissions Insurance" content={ENOWhyNeedContent} />
      <TestimonialSection />
      <WhyRightSection />
      <ProductFaqSection faqProduct={faqProduct} />
      <Footer ref={footerRef} />
    </>
  );
}
