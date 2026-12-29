import React, { useState } from "react";
import Head from "next/head";
import dynamic from "next/dynamic";

import HomeHeader from "@/component/v4/HomeHeader";
import Footer from "@/component/v3/Footer";

import ClaimBanner from "@/component/v4/Claims/ClaimBanner";
import ClaimDeliveredSection from "@/component/v4/Claims/ClaimDeliveredSection";
import ClaimToDoSection from "@/component/v4/Claims/ClaimToDoSection";
import TestimonialSection from "@/component/v4/TestimonialSection";
import ClaimsFaqSection from "@/component/v4/Claims/ClaimsFaqSection";
import ComplianceBannerSection from "@/component/v4/Homepage/ComplianceBannerSection";
import FileClaimModal from "@/component/v4/Claims/FileClaimModal";

export default function Claims() {
  const [showClaimModal, setShowClaimModal] = useState(false);
  const openClaimModal = () => setShowClaimModal(true);

  return (
    <>
      <Head>
        <title>Business Insurance Claims Support | BimaKavach India</title>
        <meta
          name="description"
          content="BimaKavach manages commercial insurance claims from start to finish. Fast filing, real-time tracking, and dedicated support at every step of your claim process."
        />
        <meta
          name="keywords"
          content="Business Insurance, Commercial Insurance, Engineering Insurance, Liability Insurance, Marine Insurance, Property Insurance, Asset Insurance, Group Health Insurance"
        />
        <link rel="canonical" href="https://www.bimakavach.com/claims/" />

        <meta property="og:url" content="https://www.bimakavach.com/claims/" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Business Insurance Claims Support | BimaKavach India" />
        <meta
          property="og:description"
          content="BimaKavach manages commercial insurance claims from start to finish. Fast filing, real-time tracking, and dedicated support at every step of your claim process."
        />
        <meta
          property="og:image"
          content="https://images.bimakavach.com/2026/common/open-graph/bimakavach-home.webp"
        />

        <meta name="twitter:card" content="summary_large_image" />
        <meta property="twitter:domain" content="bimakavach.com" />
        <meta
          property="twitter:url"
          content="https://www.bimakavach.com/claims/"
        />
        <meta name="twitter:title" content="Business Insurance Claims Support | BimaKavach India" />
        <meta
          name="twitter:description"
          content="BimaKavach manages commercial insurance claims from start to finish. Fast filing, real-time tracking, and dedicated support at every step of your claim process."
        />
        <meta
          name="twitter:image"
          content="https://images.bimakavach.com/2026/common/open-graph/bimakavach-home.webp"
        />
      </Head>
      <HomeHeader />
      <ClaimBanner onFileClaim={openClaimModal} />
      <ClaimDeliveredSection />
      <ClaimToDoSection onFileClaim={openClaimModal} />
      <TestimonialSection />
      <ClaimsFaqSection />
      <ComplianceBannerSection />
      <Footer />
      <FileClaimModal
        show={showClaimModal}
        onClose={() => setShowClaimModal(false)}
      />
    </>
  );
}
