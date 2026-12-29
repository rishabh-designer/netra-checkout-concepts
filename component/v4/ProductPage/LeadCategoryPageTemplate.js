import React, { useContext, useEffect, useRef } from "react";
import Head from "next/head";
import dynamic from "next/dynamic";

import StateContext from "@/StateContext";
import L1QuestionContext from "@/ContextAPI/L1Question";
import HomeHeader from "@/component/v4/HomeHeader";
import BreadcrumbJsonLd from "@/component/v4/BreadcrumbJsonLd";
import ProductJsonLd from "@/component/v4/ProductJsonLd";
import ProductBannerSection from "@/component/v3/ProductElements/ProductBannerSection";
import ProductSeoContent from "@/component/v4/ProductSeoContent";
import ProductAudienceSection from "@/component/v4/ProductPage/ProductAudienceSection";
import FoldClientsSection from "@/component/v3/ProductElements/FoldClientsSection";
import BimakavachProcessSection from "@/component/v4/Homepage/BimakavachProcessSection";
import TestimonialSection from "@/component/v4/TestimonialSection";
import BimaNetraBannerSection from "@/component/v4/Homepage/BimaNetraBannerSection";
import Footer from "@/component/v3/Footer";
import { blogList } from "@/staticData/v3/popularBlogsList";

const ProductFaqSection = dynamic(
  () => import("@/component/v3/ProductElements/ProductFaqSection"),
  { ssr: true }
);
const BimaInsightSection = dynamic(
  () => import("@/component/v3/ProductElements/BimaInsightSection"),
  { ssr: true }
);

export default function LeadCategoryPageTemplate({
  category,
  parentProduct,
  seoContent,
  faqProduct,
  recentBlogList,
  canonicalUrl,
  parentUrl,
  parentPath,
  relatedUrls,
  siblingProducts,
}) {
  const footerRef = useRef(null);
  const testimonialRef = useRef(null);
  const { setCurrentProductId, setCurrentProduct } = useContext(StateContext);
  const { getL1QuestionsByProductIdAPI } = useContext(L1QuestionContext);

  const pageTitle =
    category?.productMeta?.title || `${category?.name} | BimaKavach`;
  const metaDescription =
    category?.productMeta?.description ||
    category?.description ||
    parentProduct?.description ||
    "";
  const image = category?.image || parentProduct?.image;

  useEffect(() => {
    setCurrentProductId(parentProduct.id);
    setCurrentProduct(parentProduct);
    getL1QuestionsByProductIdAPI(parentProduct.id);
  }, [parentProduct.id]);

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        <meta name="description" content={metaDescription} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={metaDescription} />
        {image && <meta property="og:image" content={image} />}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={metaDescription} />
        {image && <meta name="twitter:image" content={image} />}
      </Head>

      <BreadcrumbJsonLd
        productName={category.productMeta?.breadcrumbName || category.name}
        productUrl={canonicalUrl}
        parentName={
          parentProduct.productMeta?.breadcrumbName || parentProduct.name
        }
        parentUrl={parentUrl}
      />
      <ProductJsonLd
        productName={category.name}
        productUrl={canonicalUrl}
        description={metaDescription}
        audienceType={category.description || parentProduct.description}
        relatedUrls={relatedUrls}
      />
      <HomeHeader whatsappProductName={category.name} />
      <ProductBannerSection
        footerRef={footerRef}
        immediatePurchase={parentProduct.immediate_purchase}
        icon={image}
        title={category.name}
        description={category.description || parentProduct.description}
        breadcrumbs={[
          { label: "Home", href: "/" },
          {
            label:
              parentProduct.productMeta?.breadcrumbName || parentProduct.name,
            href: parentPath,
          },
          {
            label: category.productMeta?.breadcrumbName || category.name,
          },
        ]}
        showBadge
      />
      {seoContent.length > 0 && (
        <ProductSeoContent
          productName={category.name}
          data={seoContent}
          nextSectionRef={testimonialRef}
        />
      )}
      <ProductAudienceSection
        productName={parentProduct.name}
        productShortName={parentProduct.shortName}
        productIcon={parentProduct.image}
        categories={[
          {
            id: `parent-${parentProduct.id}`,
            name: parentProduct.name,
            description: parentProduct.description,
            productMeta: parentProduct.productMeta,
            href: parentPath,
            isParentProduct: true,
          },
          ...(siblingProducts || []),
        ]}
      />
      <FoldClientsSection />
      <BimakavachProcessSection />
      <TestimonialSection ref={testimonialRef} />
      <BimaInsightSection
        blogTitle={category.name}
        blogList={recentBlogList}
        popularBlogs={blogList}
      />
      {faqProduct.length > 0 && (
        <ProductFaqSection
          faqProduct={faqProduct}
          headingPrefix={category.name}
          productUrl={canonicalUrl}
        />
      )}
      <BimaNetraBannerSection />
      <Footer ref={footerRef} />
    </>
  );
}
