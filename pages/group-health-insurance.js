import React, { useRef, useContext, useEffect } from "react";
import Head from "next/head";
import dynamic from "next/dynamic";

import HomeHeader from "@/component/v4/HomeHeader";
import BreadcrumbJsonLd from "@/component/v4/BreadcrumbJsonLd";
import ProductJsonLd from "@/component/v4/ProductJsonLd";
import Footer from "@/component/v3/Footer";
import ProductBannerSection from "@/component/v3/ProductElements/ProductBannerSection";
import FoldClientsSection from "@/component/v3/ProductElements/FoldClientsSection";
import ProductSeoContent from "@/component/v4/ProductSeoContent";
import ProductAudienceSection from "@/component/v4/ProductPage/ProductAudienceSection";
import TestimonialSection from "@/component/v4/TestimonialSection";
const ProductFaqSection = dynamic(
  () => import("@/component/v3/ProductElements/ProductFaqSection"),
  { ssr: true }
);
import { blogList } from "@/staticData/v3/popularBlogsList";

const BimaInsightSection = dynamic(
  () => import("@/component/v3/ProductElements/BimaInsightSection"),
  { ssr: true }
);
import { clients } from "@/staticData/v3/group-health-insurance";
import { getProductDetailsWithImmediatePurchase } from "@/services/productService";
import StateContext from "@/StateContext";
import L1QuestionContext from "@/ContextAPI/L1Question";
import { fetchBlogPosts } from "@/utils/blogFetcher";
import BimakavachProcessSection from "@/component/v4/Homepage/BimakavachProcessSection";

export async function getStaticProps() {
  const [posts, productDetails] = await Promise.all([
    fetchBlogPosts("20"),
    getProductDetailsWithImmediatePurchase("GHI"),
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

export default function Home({
  serverSidePosts,
  productDetails,
  seoContent,
  faqProduct,
  metaDescription,
}) {
  const footerRef = useRef(null);
  const secondSectionRef = useRef(null);
  const productTitle = "Group Health Insurance";
  const productUrl = "https://www.bimakavach.com/group-health-insurance/";
  const cover = "50 Lakh";
  const startingPrice = "7,000";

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
    cover: cover,
    startingPrice: startingPrice,
    showBadge: false,
    clients: clients,
    footerRef,
  };

  const handleSkip = () => {
    if (secondSectionRef.current) {
      secondSectionRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };
  return (
    <>
      <Head>
        <title>{productDetails?.productMeta?.title || "Group Health Insurance Policy For Your Employees"}</title>
        <meta
          name="description"
          content="Group Health Insurance covers employees and families for hospitalisation and medical emergencies. Compare group mediclaim quotes from India's top insurers."
        />
        <meta
          name="keywords"
          content="Employee Health Insurance, Group Health Insurance, Corporate Employee Health Insurance, Employee Health Insurance For Business, Corporate Health Insurance, Employee Health Insurance For Company, Group Health Insurance For Business, Medical Insurance For Companies, Group Medical Insurance, Group Mediclaim Policy, Group Health Insurance Policy, Group Health Insurance For Employees, Group Insurance For Employees, Group Medical Insurance Policy, Corporate Health Plans, Corporate Medical Insurance, Group Mediclaim Policy For Employees"
        />
        <link
          rel="canonical"
          href="https://www.bimakavach.com/group-health-insurance/"
        />

        <meta
          property="og:url"
          content="https://www.bimakavach.com/group-health-insurance/"
        />
        <meta property="og:type" content="website" />
        <meta
          property="og:title"
          content="Group Health Insurance Policy For Your Employees"
        />
        <meta
          property="og:description"
          content="Group Health Insurance covers employees and families for hospitalisation and medical emergencies. Compare group mediclaim quotes from India's top insurers."
        />
        <meta
          property="og:image"
          content="https://images.bimakavach.com/2026/common/open-graph/bimakavach-home.webp"
        />

        <meta name="twitter:card" content="summary_large_image" />
        <meta property="twitter:domain" content="bimakavach.com" />
        <meta
          property="twitter:url"
          content="https://www.bimakavach.com/group-health-insurance/"
        />
        <meta
          name="twitter:title"
          content="Group Health Insurance Policy For Your Employees"
        />
        <meta
          name="twitter:description"
          content="Group Health Insurance covers employees and families for hospitalisation and medical emergencies. Compare group mediclaim quotes from India's top insurers."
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
        popularBlogs={blogList}
      />
      <ProductFaqSection faqProduct={faqProduct} productUrl={productUrl} />
      <Footer ref={footerRef} />
    </>
  );
}
