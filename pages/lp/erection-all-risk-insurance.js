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

import { EARWhyNeedContent } from "@/staticData/lp/whyNeedContent";

import { getProductDetailsWithImmediatePurchase } from "@/services/productService";
import StateContext from "@/StateContext";
import L1QuestionContext from "@/ContextAPI/L1Question";

export async function getStaticProps() {
  const productDetails = await getProductDetailsWithImmediatePurchase("EAR");

  return {
    revalidate: 3600,
    props: {
      faqProduct: productDetails.productMeta.faq || [],
      productDetails: productDetails,
    },
  };
}

export default function EARLP({ productDetails, faqProduct }) {
  const footerRef = useRef(null);
  const productTitle = "Erection All Risk Insurance";

  const bannerProps = {
    icon: productDetails.image,
    title: productTitle,
    content: "Erection All Risk or EAR Insurance provides protection during the installation and commissioning of plant, machinery, and equipment. It covers losses or damages during installation, helping contractors and businesses manage financial risks and avoid delays or extra costs.",
    description: productDetails.description,
    items: [
      { text: "Compensation for Third-Party Bodily Injuries" },
      { text: "Third-Party Property Damage Covered" },
      { text: "Legal Defence Costs" },
    ],
    cover: "1 Crore",
    startingPrice: "4,500",
    showBadge: false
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
        <title>Erection All Risk Insurance Policy | Get EAR Policy Quotes Online</title>
        <meta name="robots" content="noindex, nofollow" />
        <meta
          name="description"
          content="Erection All Risk Insurance policy covers risks during the installation of machinery, equipment, and structures, including damage and third-party liabilities. Get quotes today!"
        />
        <link
          rel="canonical"
          href="https://www.bimakavach.com/lp/erection-all-risk-insurance/"
        />
      </Head>
      <LPHeader />
      <LPProductBannerSection footerRef={footerRef} {...bannerProps} />
      <WhyNeedSection heading="Erection All Risk Insurance / EAR Insurance" content={EARWhyNeedContent} />
      <TestimonialSection />
      <WhyRightSection />
      <ProductFaqSection faqProduct={faqProduct} />
      <Footer ref={footerRef} />
    </>
  );
}
