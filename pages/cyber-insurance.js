import React, { useContext, useEffect, useRef } from "react";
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
import { clients } from "@/staticData/v3/cyber-insurance";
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
    fetchBlogPosts("33"),
    getProductDetailsWithImmediatePurchase("Cyber"),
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
  const productTitle = "Cyber Insurance";
  const productUrl = "https://www.bimakavach.com/cyber-insurance/";

  const bannerProps = {
    immediatePurchase: productDetails?.immediate_purchase,
    icon: productDetails?.image,
    title: productTitle,
    description: productDetails?.description,
    cover: "50 Lakh",
    startingPrice: "50,000",
    clients: clients,
  };

  const { setCurrentProductId, setCurrentProduct } = useContext(StateContext);
  const { getL1QuestionsByProductIdAPI } = useContext(L1QuestionContext);

  useEffect(() => {
    setCurrentProductId(productDetails.id);
    setCurrentProduct(productDetails);
    getL1QuestionsByProductIdAPI(productDetails?.id);
  }, []);

  const handleSkip = () => {
    if (secondSectionRef.current) {
      secondSectionRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      <Head>
        <title>{productDetails?.productMeta?.title || "Cyber Insurance | Protect Businesss from Cyberattacks"}</title>
        <meta
          name="description"
          content="Cyber Insurance protects your business from data breaches, ransomware, and cyberattacks. BimaKavach uses AI risk analysis to match you with the right cyber plan."
        />
        <meta
          name="keywords"
          content="Cyber Insurance, Cybersecurity Insurance, Data Breach Coverage, Cyber Liability Insurance, Business Cyber Protection, Cyber Attack Insurance, Data Protection Insurance, Network Security Insurance, Ransomware Insurance, Information Security Insurance, Cyber Risk Insurance, IT Infrastructure Insurance, Digital Security Insurance, Privacy Liability Coverage, Cybercrime Insurance, Cyber Risk Management, Cyber Insurance Policy, Technology Insurance, Cybersecurity Risk Coverage, Cyber Security Insurance, Cyber Insurance Coverage, Commercial Cyber Insurance, Corporate Cyber Insurance"
        />
        <link
          rel="canonical"
          href="https://www.bimakavach.com/cyber-insurance/"
        />

        <meta
          property="og:url"
          content="https://www.bimakavach.com/cyber-insurance/"
        />
        <meta property="og:type" content="website" />
        <meta
          property="og:title"
          content="Cyber Insurance | Protect Businesss from Cyberattacks"
        />
        <meta
          property="og:description"
          content="Cyber Insurance protects your business from data breaches, ransomware, and cyberattacks. BimaKavach uses AI risk analysis to match you with the right cyber plan."
        />
        <meta
          property="og:image"
          content="https://images.bimakavach.com/2026/common/open-graph/bimakavach-home.webp"
        />

        <meta name="twitter:card" content="summary_large_image" />
        <meta property="twitter:domain" content="bimakavach.com" />
        <meta
          property="twitter:url"
          content="https://www.bimakavach.com/cyber-insurance/"
        />
        <meta
          name="twitter:title"
          content="Cyber Insurance | Protect Businesss from Cyberattacks"
        />
        <meta
          name="twitter:description"
          content="Cyber Insurance protects your business from data breaches, ransomware, and cyberattacks. BimaKavach uses AI risk analysis to match you with the right cyber plan."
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
      <BimaNetraBannerSection />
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
