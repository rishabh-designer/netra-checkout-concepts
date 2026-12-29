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

import { PLWhyNeedContent } from "@/staticData/lp/whyNeedContent";

import { getProductDetailsWithImmediatePurchase } from "@/services/productService";
import StateContext from "@/StateContext";
import L1QuestionContext from "@/ContextAPI/L1Question";
import BimaNetraBannerSection from "@/component/v4/Homepage/BimaNetraBannerSection";

export async function getStaticProps() {
  const productDetails = await getProductDetailsWithImmediatePurchase("Product_Liability");

  return {
    revalidate: 3600,
    props: {
      faqProduct: productDetails.productMeta.faq || [],
      productDetails: productDetails,
    },
  };
}

export default function PLLP({ productDetails, faqProduct }) {
  const footerRef = useRef(null);
  const productTitle = "Product Liability Insurance";

  const bannerProps = {
    icon: productDetails.image,
    title: productTitle,
    content: "Product liability insurance protects your business against claims arising from defective products. It covers legal costs, medical expenses, and damages, helping reduce financial risk if a product causes injury or loss.",
    description: productDetails.description,
    items: [
      { text: "Compensation for Third-Party Bodily Injuries" },
      { text: "Third-Party Property Damage Covered" },
      { text: "Legal Defence Costs" },
    ],
    cover: "25 Lakh",
    immediatePurchase: true,
    startingPrice: "4,000",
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
        <title>Product Liability Insurance | Buy Product Liability Insurance Policy Online</title>
        <meta name="robots" content="noindex, nofollow" />
        <meta
          name="description"
          content="Product Liability Insurance shields your business from costly claims due to product defects, injuries, and property damage. Get quotes or buy online now!"
        />
        <link
          rel="canonical"
          href="https://www.bimakavach.com/lp/product-liability-insurance/"
        />
      </Head>
      <LPHeader />
      <LPProductBannerSection footerRef={footerRef} {...bannerProps} />
      <WhyNeedSection heading="Product Liability Insurance" content={PLWhyNeedContent} />
      <TestimonialSection />
      <WhyRightSection />
      <ProductFaqSection faqProduct={faqProduct} />
      <BimaNetraBannerSection />
      <Footer ref={footerRef} />
    </>
  );
}
