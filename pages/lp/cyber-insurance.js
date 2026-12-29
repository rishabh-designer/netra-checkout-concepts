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

import { CyberWhyNeedContent } from "@/staticData/lp/whyNeedContent";

import { getProductDetailsWithImmediatePurchase } from "@/services/productService";
import StateContext from "@/StateContext";
import L1QuestionContext from "@/ContextAPI/L1Question";
import BimaNetraBannerSection from "@/component/v4/Homepage/BimaNetraBannerSection";

export async function getStaticProps() {
  const productDetails = await getProductDetailsWithImmediatePurchase("Cyber");

  return {
    revalidate: 3600,
    props: {
      faqProduct: productDetails.productMeta.faq || [],
      productDetails: productDetails,
    },
  };
}

export default function CyberLp({ productDetails, faqProduct }) {
  const footerRef = useRef(null);
  const productTitle = "Cyber Insurance for Business";

  const bannerProps = {
    icon: productDetails.image,
    title: productTitle,
    content: "Cyber Insurance protects your business from losses caused by data breaches, hacking, and online fraud. It covers recovery costs, legal fees, and customer notification expenses, helping your business recover quickly after a cyberattack.",
    description: productDetails.description,
    items: [
      { text: "Data Recovery Cost" },
      { text: "Ransom Demanded by Hackers" },
      { text: "Fraudulent Fund Transfer" },
      { text: "Covers Client Data Leak" },
    ],
    cover: "50 Lakh",
    immediatePurchase: true,
    startingPrice: "50,000"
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
        <title>Cyber Insurance | Cyber Liability Insurance Policy Online</title>
        <meta name="robots" content="noindex, nofollow" />
        <meta
          name="description"
          content="Cyber Insurance safeguards your business from data breaches, cyberattacks, and digital threats. Comprehensive financial protection against cyber risks - get quotes or buy online now!"
        />
        <link
          rel="canonical"
          href="https://www.bimakavach.com/lp/cyber-insurance/"
        />
      </Head>
      <LPHeader />
      <LPProductBannerSection footerRef={footerRef} {...bannerProps} />
      <BimaNetraBannerSection />
      <WhyNeedSection heading="Cyber Insurance" content={CyberWhyNeedContent} />
      <TestimonialSection />
      <WhyRightSection />
      <ProductFaqSection faqProduct={faqProduct} />
      <Footer ref={footerRef} />
    </>
  );
}
