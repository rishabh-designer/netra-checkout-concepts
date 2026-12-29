import React from "react";
import Head from "next/head";

import HomeHeader from "@/component/v4/HomeHeader";
import Footer from "@/component/v3/Footer";
import FaqPage from "@/component/v4/FaqPage";

const FAQ = () => {
  return (
    <>
      <Head>
        <title>Business Insurance FAQ in India | BimaKavach Help</title>
        <meta
          name="description"
          content="Have questions about commercial insurance? Explore BimaKavach's FAQ for clear answers on coverage, claims, policy types, and buying the right plan online."
        />
        <meta
          name="keywords"
          content="BimaKavach FAQ, Business Insurance FAQ, Insurance Solutions, SME Insurance, Corporate Insurance, Insurance Help, BimaKavach Support"
        />
        <link rel="canonical" href="https://www.bimakavach.com/faq/" />

        <meta property="og:url" content="https://www.bimakavach.com/faq/" />
        <meta property="og:type" content="website" />
        <meta
          property="og:title"
          content="Business Insurance FAQ in India | BimaKavach Help"
        />
        <meta
          property="og:description"
          content="Have questions about commercial insurance? Explore BimaKavach's FAQ for clear answers on coverage, claims, policy types, and buying the right plan online."
        />
        <meta
          property="og:image"
          content="https://images.bimakavach.com/2026/common/open-graph/bimakavach-home.webp"
        />

        <meta name="twitter:card" content="summary_large_image" />
        <meta property="twitter:domain" content="bimakavach.com" />
        <meta
          property="twitter:url"
          content="https://www.bimakavach.com/faq/"
        />
        <meta
          name="twitter:title"
          content="Business Insurance FAQ in India | BimaKavach Help"
        />
        <meta
          name="twitter:description"
          content="Have questions about commercial insurance? Explore BimaKavach's FAQ for clear answers on coverage, claims, policy types, and buying the right plan online."
        />
        <meta
          name="twitter:image"
          content="https://images.bimakavach.com/2026/common/open-graph/bimakavach-home.webp"
        />
      </Head>
      <HomeHeader />
      <FaqPage />
      <Footer />
    </>
  );
};

export default FAQ;
