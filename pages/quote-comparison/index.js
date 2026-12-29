import React from "react";
import Head from "next/head";

import HeaderPlain from "@/component/v3/HeaderPlain";
import QuoteComparisonSection from "@/component/v4/QuoteComparisonSection";
import FooterPlain from "@/component/v3/FooterPlain";

export default function QuoteComparison() {
  return (
    <>
      <Head>
        <title>Insurance Quote Comparison | BimaKavach</title>
        <meta
          name="description"
          content="Compare customized quotes from top insurers. 24*7 claims support. Policy curated only for your business."
        />
        <meta name="robots" content="noindex" />
      </Head>
      <HeaderPlain />
      <QuoteComparisonSection />
      <FooterPlain starContent="true" />
    </>
  );
}
