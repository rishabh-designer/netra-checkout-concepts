import React from "react";
import Head from "next/head";
import dynamic from "next/dynamic";

import Header from "@/component/v3/Header";
import Footer from "@/component/v3/Footer";
import ResourceBanner from "@/component/v3/ResourceBanner";
import CaseStudySection from "@/component/v3/ProductElements/CaseStudySection";
import BimaInsightSection from "@/component/v3/ProductElements/BimaInsightSection";

import { blogList } from "@/staticData/v3/resources";

export default function Resources() {
  return (
    <>
      <Head>
        <title>Business Insurance Guides & Resources | BimaKavach</title>
        <meta
          name="description"
          content="Access BimaKavach's library of insurance guides, case studies, and risk insights on commercial products tailored for Indian SMEs and enterprises online."
        />
        <meta
          name="keywords"
          content="BimaKavach Blog, BimaKavach Case Study, BimaKavach Resource, Business Insurance, Commercial Insurances"
        />
        <link rel="canonical" href="https://www.bimakavach.com/resources/" />

        <meta
          property="og:url"
          content="https://www.bimakavach.com/resources/"
        />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Business Insurance Guides & Resources | BimaKavach" />
        <meta
          property="og:description"
          content="Access BimaKavach's library of insurance guides, case studies, and risk insights on commercial products tailored for Indian SMEs and enterprises online."
        />
        <meta
          property="og:image"
          content="https://images.bimakavach.com/2026/common/open-graph/bimakavach-home.webp"
        />

        <meta name="twitter:card" content="summary_large_image" />
        <meta property="twitter:domain" content="bimakavach.com" />
        <meta
          property="twitter:url"
          content="https://www.bimakavach.com/resources/"
        />
        <meta name="twitter:title" content="Business Insurance Guides & Resources | BimaKavach" />
        <meta
          name="twitter:description"
          content="Access BimaKavach's library of insurance guides, case studies, and risk insights on commercial products tailored for Indian SMEs and enterprises online."
        />
        <meta
          name="twitter:image"
          content="https://images.bimakavach.com/2026/common/open-graph/bimakavach-home.webp"
        />
      </Head>
      <Header active="Resources" />
      <ResourceBanner />
      <CaseStudySection />
      <BimaInsightSection blogList={blogList} />
      <Footer />
    </>
  );
}
