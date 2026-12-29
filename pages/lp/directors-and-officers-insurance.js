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

import { DNOWhyNeedContent } from "@/staticData/lp/whyNeedContent";

import { getProductDetailsWithImmediatePurchase } from "@/services/productService";
import StateContext from "@/StateContext";
import L1QuestionContext from "@/ContextAPI/L1Question";
import BimaNetraBannerSection from "@/component/v4/Homepage/BimaNetraBannerSection";

export async function getStaticProps() {
  const productDetails = await getProductDetailsWithImmediatePurchase("D&O");

  return {
    revalidate: 3600,
    props: {
      faqProduct: productDetails.productMeta.faq || [],
      productDetails: productDetails,
    },
  };
}

export default function DAndOLP({ productDetails, faqProduct }) {
  const footerRef = useRef(null);
  const productTitle = "Directors and Officers Insurance";

  const bannerProps = {
    icon: productDetails.image,
    title: productTitle,
    content: "Directors and Officers Insurance or D&O insurance protects company leaders against claims arising from decisions and actions taken in their roles. It covers legal defence costs and settlement amounts, safeguarding their personal finances.",
    description: productDetails.description,
    items: [
      { text: "Legal Defence Costs" },
      { text: "Civil Fines and Penalties" },
      { text: "Claims From Employees" },
      { text: "Regulatory Investigations" },
    ],
    cover: "25 Lakh",
    startingPrice: "4,000",
    showBadge: true,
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
        <title>Directors and Officers Insurance | Buy D&O Insurance Policy Online</title>
        <meta name="robots" content="noindex, nofollow" />
        <meta
          name="description"
          content="Protect your company's leaders with D&O (Directors and Officers) Liability Insurance. Shield executives from costly legal claims and lawsuits. Get quotes or buy online now!"
        />
        <link
          rel="canonical"
          href="https://www.bimakavach.com/lp/directors-and-officers-insurance/"
        />
      </Head>
      <LPHeader />
      <LPProductBannerSection footerRef={footerRef} {...bannerProps} />
      <WhyNeedSection heading="Directors & Ofiicers (D&O) Insurance" content={DNOWhyNeedContent} />
      <TestimonialSection />
      <WhyRightSection />
      <ProductFaqSection faqProduct={faqProduct} />
      <BimaNetraBannerSection />
      <Footer ref={footerRef} />
    </>
  );
}
