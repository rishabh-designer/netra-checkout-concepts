import React, { useEffect, useContext, useRef } from "react";
import Head from "next/head";
import dynamic from "next/dynamic";

import HomeHeader from "@/component/v4/HomeHeader";
import BreadcrumbJsonLd from "@/component/v4/BreadcrumbJsonLd";
import ProductJsonLd from "@/component/v4/ProductJsonLd";
import Footer from "@/component/v3/Footer";
import ProductBannerSection from "@/component/v3/ProductElements/ProductBannerSection";
import FoldClientsSection from "@/component/v3/ProductElements/FoldClientsSection";
const ProductFaqSection = dynamic(
  () => import("@/component/v3/ProductElements/ProductFaqSection"),
  { ssr: true }
);
const BimaInsightSection = dynamic(
  () => import("@/component/v3/ProductElements/BimaInsightSection"),
  { ssr: true }
);

import { clients } from "@/staticData/v3/errors-and-omissions-insurance";

import TestimonialSection from "@/component/v4/TestimonialSection";
import ProductSeoContent from "@/component/v4/ProductSeoContent";
import ProductAudienceSection from "@/component/v4/ProductPage/ProductAudienceSection";
import { blogList } from "@/staticData/v3/popularBlogsList";
import { getProductDetailsWithImmediatePurchase } from "@/services/productService";
import StateContext from "@/StateContext";
import L1QuestionContext from "@/ContextAPI/L1Question";
import { fetchBlogPosts } from "@/utils/blogFetcher";
import BimakavachProcessSection from "@/component/v4/Homepage/BimakavachProcessSection";

export async function getStaticProps() {
  const [posts, productDetails] = await Promise.all([
    fetchBlogPosts("6"),
    getProductDetailsWithImmediatePurchase("E&O"),
  ]);
  return {
    revalidate: 3600,
    props: {
      seoContent: JSON.parse(productDetails.productMeta.meta || "[]"),
      faqProduct: productDetails.productMeta.faq || [],
      metaDescription: productDetails.productMeta.description || "",
      productDetails: productDetails,
      recentBlogList: posts,
    },
  };
}

export default function Home({
  recentBlogList,
  productDetails,
  seoContent,
  faqProduct,
  metaDescription,
}) {
  const footerRef = useRef(null);
  const secondSectionRef = useRef(null);
  const productTitle = "Errors and Omissions Insurance";
  const productUrl = "https://www.bimakavach.com/errors-and-omissions-insurance/";

  const { setCurrentProductId, setCurrentProduct } = useContext(StateContext);
  const { getL1QuestionsByProductIdAPI } = useContext(L1QuestionContext);

  useEffect(() => {
    setCurrentProductId(productDetails.id);
    setCurrentProduct(productDetails);
    getL1QuestionsByProductIdAPI(productDetails?.id);
  }, []);

  const bannerProps = {
    immediatePurchase: productDetails?.immediate_purchase,
    icon: productDetails?.image,
    title: productTitle,
    description: productDetails?.description,
    clients: clients,
    cover: "25 Lakh",
    startingPrice: "10,000",
  };

  const handleSkip = () => {
    if (secondSectionRef.current) {
      secondSectionRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      <Head>
        <title>{productDetails?.productMeta?.title || "Errors & Omissions Insurance | Buy E&O Policy India"}</title>
        <meta
          name="description"
          content=" Errors and Omissions Insurance shields your business from negligence claims and professional mistakes. Buy E&O policy from India's top insurers online."
        />
        <meta
          name="keywords"
          content="Errors And Omissions Insurance, Professional Indemnity Insurance, E&O Insurance, Professional Liability Insurance, Professional Indemnity Policy, Professional Indemnity Insurance In India, E & O Insurance, E&O Policy, Errors And Omissions Policy, E And O Insurance, Errors And Omissions Insurance Policy, Errors & Omissions Insurance"
        />
        <link
          rel="canonical"
          href="https://www.bimakavach.com/errors-and-omissions-insurance/"
        />

        <meta
          property="og:url"
          content="https://www.bimakavach.com/errors-and-omissions-insurance/"
        />
        <meta property="og:type" content="website" />
        <meta
          property="og:title"
          content="Errors & Omissions Insurance | Buy E&O Policy India"
        />
        <meta
          property="og:description"
          content=" Errors and Omissions Insurance shields your business from negligence claims and professional mistakes. Buy E&O policy from India's top insurers online."
        />
        <meta
          property="og:image"
          content="https://images.bimakavach.com/2026/common/open-graph/bimakavach-home.webp"
        />

        <meta name="twitter:card" content="summary_large_image" />
        <meta property="twitter:domain" content="bimakavach.com" />
        <meta
          property="twitter:url"
          content="https://www.bimakavach.com/errors-and-omissions-insurance/"
        />
        <meta
          name="twitter:title"
          content="Errors & Omissions Insurance | Buy E&O Policy India"
        />
        <meta
          name="twitter:description"
          content=" Errors and Omissions Insurance shields your business from negligence claims and professional mistakes. Buy E&O policy from India's top insurers online."
        />
        <meta
          name="twitter:image"
          content="https://images.bimakavach.com/2026/common/open-graph/bimakavach-home.webp"
        />
      </Head>
      <BreadcrumbJsonLd
        productName={
          productDetails?.productMeta?.breadcrumbName || productTitle
        }
        productUrl={productUrl}
      />
      <ProductJsonLd
        productName={productTitle}
        productUrl={productUrl}
        description={metaDescription}
        audienceType={productDetails?.description}
        relatedUrls={productDetails.relatedProductUrls}
      />
      <HomeHeader whatsappProductName={productTitle} />
      <ProductBannerSection footerRef={footerRef} {...bannerProps} />
      <ProductSeoContent
        productName={productTitle}
        data={seoContent}
        handleSkip={handleSkip}
        nextSectionRef={secondSectionRef}
      />
      <ProductAudienceSection
        productName={productTitle}
        productShortName={productDetails.shortName}
        categories={productDetails.leadCategories}
        productIcon={productDetails.image}
      />
      <FoldClientsSection />
      <BimakavachProcessSection />
      <TestimonialSection ref={secondSectionRef} />
      <BimaInsightSection
        blogTitle={productTitle}
        blogList={recentBlogList}
        popularBlogs={blogList}
      />
      <ProductFaqSection faqProduct={faqProduct} productUrl={productUrl} />
      <Footer ref={footerRef} />
    </>
  );
}
