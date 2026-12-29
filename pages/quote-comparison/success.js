import React from "react";
import Head from "next/head";

import HeaderPlain from "@/component/v3/HeaderPlain";
import FooterPlain from "@/component/v3/FooterPlain";
import QuoteComparisonSuccessSection from "@/component/v4/QuoteComparisonSuccessSection";

export default function QuoteComparisonSuccess() {
  return (
    <>
      <Head>
        <title>Insurance Quote Comparison Success | BimaKavach</title>
        <meta
          name="description"
          content="Compare customized quotes from top insurers. 24*7 claims support. Policy curated only for your business."
        />
        <meta name="robots" content="noindex" />
      </Head>
      <HeaderPlain />
      <QuoteComparisonSuccessSection />
      <FooterPlain />
    </>
  );
}
