import React, { useEffect, useRef } from "react";
import Head from "next/head";

import HomeHeader from "@/component/v4/HomeHeader";
import Footer from "@/component/v3/Footer";
import HeroBannerSection from "@/component/v4/Homepage/HeroBannerSection";
import ProductGridSection from "@/component/v4/Homepage/ProductGridSection";
import BimakavachProcessSection from "@/component/v4/Homepage/BimakavachProcessSection";
import PolicyPlatformSection from "@/component/v4/Homepage/PolicyPlatformSection";
import BimaNetraBannerSection from "@/component/v4/Homepage/BimaNetraBannerSection";
import TestimonialSection from "@/component/v4/TestimonialSection";
import ComplianceBannerSection from "@/component/v4/Homepage/ComplianceBannerSection";
import { trackHomepageViewed } from "@/utils/analytics/mixpanel";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://www.bimakavach.com/#organization",
  name: "BimaKavach",
  url: "https://www.bimakavach.com/",
  description:
    "BimaKavach is an IRDAI-licensed AI-powered business insurance brokerage platform helping Indian SMEs and startups compare and buy the right insurance policy online.",
  logo: "https://www.bimakavach.com/images/v4/bk-logo.svg",
  brand: {
    "@type": "Brand",
    "@id": "https://www.bimakavach.com/#brand",
    name: "BimaKavach",
    logo: "https://www.bimakavach.com/images/v4/bk-logo.svg",
    url: "https://www.bimakavach.com/",
  },
  founder: {
    "@type": "Person",
    name: "Tejas Jain",
    jobTitle: "CEO",
  },
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+91-9036554785",
    contactType: "sales",
    areaServed: "IN",
    availableLanguage: ["en", "hi"],
  },
  sameAs: [
    "https://www.facebook.com/BimaKavachOfficial/",
    "https://in.linkedin.com/company/bimakavach",
    "https://www.instagram.com/bimakavach/",
    "https://www.crunchbase.com/organization/bimakavach-c78a",
    "https://tracxn.com/d/companies/bimakavach/__AQhnDkCy2CMYlD_FS7C0vyfH3Zf1pVifSzofIGM7otg",
    "https://www.wikidata.org/wiki/Q141141921",
  ],
};

export default function Homepage() {
  const footerRef = useRef(null);

  useEffect(() => {
    trackHomepageViewed();
  }, []);

  return (
    <>
      <Head>
        {/* Preload the hero banner — it's the LCP element. Images are served
            unoptimized (raw URL, no /_next/image), so this href matches the
            resource next/image actually fetches and avoids a double download. */}
        <link
          rel="preload"
          as="image"
          href={`https://${NEXT_IMAGE_BASE_URL}/2026/home/hero/hero-banner.webp`}
          media="(min-width: 768px)"
          fetchPriority="high"
        />
        <link
          rel="preload"
          as="image"
          href={`https://${NEXT_IMAGE_BASE_URL}/2026/home/hero/hero-mobile.webp`}
          media="(max-width: 767px)"
          fetchPriority="high"
        />
        <title>BimaKavach | Business Insurance Platform Powered by AI</title>
        <meta
          name="description"
          content="Buy business insurance online from India's top 25 insurers in minutes with AI-powered risk analysis, policy comparison, and customised coverage for businesses in India"
        />
        <meta
          name="keywords"
          content="Business Insurance, Commercial Insurance, Engineering Insurance, Liability Insurance, Marine Insurance, Property Insurance, Asset Insurance, and Group Health Insurance"
        />
        <link rel="canonical" href="https://www.bimakavach.com/" />
        <meta property="og:url" content="https://www.bimakavach.com/" />
        <meta property="og:type" content="website" />
        <meta
          property="og:title"
          content="BimaKavach | Business Insurance Platform Powered by AI"
        />
        <meta
          property="og:description"
          content="Buy business insurance online from India's top 25 insurers in minutes with AI-powered risk analysis, policy comparison, and customised coverage for businesses in India"
        />
        <meta
          property="og:image"
          content="https://images.bimakavach.com/2026/common/open-graph/bimakavach-home.webp"
        />

        <meta name="twitter:card" content="summary_large_image" />
        <meta property="twitter:domain" content="https://www.bimakavach.com/" />
        <meta property="twitter:url" content="https://www.bimakavach.com/" />
        <meta
          name="twitter:title"
          content="BimaKavach | Business Insurance Platform Powered by AI"
        />
        <meta
          name="twitter:description"
          content="Buy business insurance online from India's top 25 insurers in minutes with AI-powered risk analysis, policy comparison, and customised coverage for businesses in India"
        />
        <meta
          name="twitter:image"
          content="https://images.bimakavach.com/2026/common/open-graph/bimakavach-home.webp"
        />
        <script
          key="organization-json-ld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema).replace(/</g, "\\u003c"),
          }}
        />
      </Head>
      <HomeHeader />
      <HeroBannerSection footerRef={footerRef} />
      <ProductGridSection />
      <BimakavachProcessSection />
      <PolicyPlatformSection />
      <TestimonialSection />
      <BimaNetraBannerSection />
      <ComplianceBannerSection />
      <Footer ref={footerRef} />
    </>
  );
}
