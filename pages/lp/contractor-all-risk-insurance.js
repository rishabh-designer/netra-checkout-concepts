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

import { CARWhyNeedContent } from "@/staticData/lp/whyNeedContent";

import { getProductDetailsWithImmediatePurchase } from "@/services/productService";
import StateContext from "@/StateContext";
import L1QuestionContext from "@/ContextAPI/L1Question";

export async function getStaticProps() {
  const productDetails = await getProductDetailsWithImmediatePurchase("CAR");

  return {
    revalidate: 3600,
    props: {
      faqProduct: productDetails.productMeta.faq || [],
      productDetails: productDetails,
    },
  };
}

export default function CARLP({ productDetails, faqProduct }) {
  const footerRef = useRef(null);
  const productTitle = "Contractor All Risk Insurance";

  const bannerProps = {
    icon: productDetails.image,
    title: productTitle,
    content: "A Contractors All Risk insurance policy, also called Contractors All Risks or Contractor Insurance, protects construction and civil engineering projects from damage to property, materials, machinery, and third-party liability, covering accidents, natural events, and unexpected losses on site.",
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
        <title>Contractor's All Risk Insurance Policy | Get CAR Policy Quotes Online</title>
        <meta name="robots" content="noindex, nofollow" />
        <meta
          name="description"
          content="Construction All Risk Insurance: Contractor All Risk Policy offers comprehensive coverage for construction projects, protecting against physical damage to the site, materials, and equipment, as well as third-party liabilities during construction. Get quotes today!"
        />
        <link
          rel="canonical"
          href="https://www.bimakavach.com/lp/contractor-all-risk-insurance/"
        />
      </Head>
      <LPHeader />
      <LPProductBannerSection footerRef={footerRef} {...bannerProps} />
      <WhyNeedSection heading="Contractor All Risk Insurance / CAR Insurance" content={CARWhyNeedContent} />
      <TestimonialSection />
      <WhyRightSection />
      <ProductFaqSection faqProduct={faqProduct} />
      <Footer ref={footerRef} />
    </>
  );
}
