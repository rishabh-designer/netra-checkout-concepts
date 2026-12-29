import React from "react";
import Head from "next/head";
import dynamic from "next/dynamic";

import Header from "@/component/v3/Header";
import Footer from "@/component/v3/Footer";
import RecommendationResultSection from "@/component/v3/BimaSalaah/RecommendationResultSection";

export default function RecommendationResult() {
  return (
    <>
      <Head>
        <title>BimaSalaah | Simplifying Business Insurance in India</title>
        <meta
          name="description"
          content="Bima Salaah by BimaKavach offers free, AI-powered insurance consultation. Get personalised policy recommendations based on risk and gap analysis online today."
        />
        <meta name="robots" content="noindex" />
      </Head>
      <Header />
      <RecommendationResultSection />
      <Footer />
    </>
  );
}
