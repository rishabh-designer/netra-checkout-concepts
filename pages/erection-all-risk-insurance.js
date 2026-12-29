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
import ProductSeoContent from "@/component/v4/ProductSeoContent";
import ProductAudienceSection from "@/component/v4/ProductPage/ProductAudienceSection";
import TestimonialSection from "@/component/v4/TestimonialSection";
import { blogList as popularBlogs } from "@/staticData/v3/popularBlogsList";
import { clients } from "@/staticData/v3/erection-all-risk-insurance";
import { getProductDetailsWithImmediatePurchase } from "@/services/productService";
import StateContext from "@/StateContext";
import L1QuestionContext from "@/ContextAPI/L1Question";
import { fetchBlogPosts } from "@/utils/blogFetcher";
import BimakavachProcessSection from "@/component/v4/Homepage/BimakavachProcessSection";

export default function Home({ serverSidePosts, productDetails, seoContent, faqProduct, metaDescription }) {
  const footerRef = useRef(null);
  const secondSectionRef = useRef(null);
  const productTitle = "Erection All Risk Insurance";
  const productUrl = "https://www.bimakavach.com/erection-all-risk-insurance/";
  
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
    cover: "1 Crore",
    startingPrice: "4,500",
    showBadge: false,
    clients: clients,
  };
  const handleSkip = () => {
    if (secondSectionRef.current) {
      secondSectionRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };
  return (
    <>
      <Head>
        <title>{productDetails?.productMeta?.title || "Erection All Risk Insurance | Get EAR Policy Quotes"}</title>
        <meta
          name="description"
          content="Protect installation projects with Erection All Risk Insurance. EAR covers machinery damage and third-party liability during erection. Get EAR quotes online."
        />
        <meta
          name="keywords"
          content="Erection All Risk Insurance Policy, Erection All Risk, Erection All Risk Policy, EAR Insurance, EAR Policy"
        />
        <link
          rel="canonical"
          href="https://www.bimakavach.com/erection-all-risk-insurance/"
        />
        <meta
          property="og:url"
          content="https://www.bimakavach.com/erection-all-risk-insurance/"
        />
        <meta property="og:type" content="website" />
        <meta
          property="og:title"
          content="Erection All Risk Insurance | Get EAR Policy Quotes"
        />
        <meta
          property="og:description"
          content="Protect installation projects with Erection All Risk Insurance. EAR covers machinery damage and third-party liability during erection. Get EAR quotes online."
        />
        <meta
          property="og:image"
          content="https://images.bimakavach.com/2026/common/open-graph/bimakavach-home.webp"
        />
        <meta name="twitter:card" content="summary_large_image" />
        <meta property="twitter:domain" content="bimakavach.com" />
        <meta
          property="twitter:url"
          content="https://www.bimakavach.com/erection-all-risk-insurance/"
        />
        <meta
          name="twitter:title"
          content="Erection All Risk Insurance | Get EAR Policy Quotes"
        />
        <meta
          name="twitter:description"
          content="Protect installation projects with Erection All Risk Insurance. EAR covers machinery damage and third-party liability during erection. Get EAR quotes online."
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
        blogList={serverSidePosts}
        popularBlogs={popularBlogs}
      />
      <ProductFaqSection faqProduct={faqProduct} productUrl={productUrl} />
      <Footer ref={footerRef} />
    </>
  );
}

export async function getStaticProps() {
  const [posts, productDetails] = await Promise.all([
    fetchBlogPosts("25"),
    getProductDetailsWithImmediatePurchase("EAR"),
  ]);

  return {
    revalidate: 3600,
    props: {
      seoContent: JSON.parse(productDetails.productMeta.meta || "[]"),
      faqProduct: productDetails.productMeta.faq || [],
      metaDescription: productDetails.productMeta.description || "",
      productDetails: productDetails,
      serverSidePosts: posts,
    },
  };
}
