import React, { useRef, useContext, useEffect } from "react";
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

import { clients } from "@/staticData/v3/general-liability-insurance";
import TestimonialSection from "@/component/v4/TestimonialSection";
import ProductSeoContent from "@/component/v4/ProductSeoContent";
import ProductAudienceSection from "@/component/v4/ProductPage/ProductAudienceSection";
import { blogList } from "@/staticData/v3/popularBlogsList";
import { getProductDetailsWithImmediatePurchase } from "@/services/productService";
import { fetchBlogPosts } from "@/utils/blogFetcher";
import StateContext from "@/StateContext";
import L1QuestionContext from "@/ContextAPI/L1Question";
import BimakavachProcessSection from "@/component/v4/Homepage/BimakavachProcessSection";
import BimaNetraBannerSection from "@/component/v4/Homepage/BimaNetraBannerSection";

export async function getStaticProps() {
  const [posts, productDetails] = await Promise.all([
    fetchBlogPosts("7"),
    getProductDetailsWithImmediatePurchase("CGL"),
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

export default function Home({ recentBlogList, productDetails, seoContent, faqProduct, metaDescription }) {
  const footerRef = useRef(null);
  const secondSectionRef = useRef(null);
  const productTitle = "Commercial General Liability Insurance";
  const productUrl = "https://www.bimakavach.com/general-liability-insurance/";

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
    showBadge: true,
    cover: "25 Lakh",
    startingPrice: "3,000",
  };

  const handleSkip = () => {
    if (secondSectionRef.current) {
      secondSectionRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      <Head>
        <title>{productDetails?.productMeta?.title || "Commercial General Liability(CGL) Insurance Policy"}</title>
        <meta
          name="description"
          content="Protect your business from third-party liability claims with Commercial General Liability Insurance. Buy CGL policy from India's top insurers online."
        />
        <meta
          name="keywords"
          content="General Liability Insurance, Commercial General Liability Insurance, CGL Insurance, Comprehensive General Liability Insurance, CGL Policy, General Liability Insurance Policy, Commercial General Liability Insurance Policy"
        />
        <link
          rel="canonical"
          href="https://www.bimakavach.com/general-liability-insurance/"
        />

        <meta
          property="og:url"
          content="https://www.bimakavach.com/general-liability-insurance/"
        />
        <meta property="og:type" content="website" />
        <meta
          property="og:title"
          content="Commercial General Liability(CGL) Insurance Policy"
        />
        <meta
          property="og:description"
          content="Protect your business from third-party liability claims with Commercial General Liability Insurance. Buy CGL policy from India's top insurers online."
        />
        <meta
          property="og:image"
          content="https://images.bimakavach.com/2026/common/open-graph/bimakavach-home.webp"
        />

        <meta name="twitter:card" content="summary_large_image" />
        <meta property="twitter:domain" content="bimakavach.com" />
        <meta
          property="twitter:url"
          content="https://www.bimakavach.com/general-liability-insurance/"
        />
        <meta
          name="twitter:title"
          content="Commercial General Liability(CGL) Insurance Policy"
        />
        <meta
          name="twitter:description"
          content="Protect your business from third-party liability claims with Commercial General Liability Insurance. Buy CGL policy from India's top insurers online."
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
      <BimaNetraBannerSection />
      <Footer ref={footerRef} />
    </>
  );
}
