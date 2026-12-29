import React from "react";
import Head from "next/head";

import HeaderPlain from "@/component/v3/HeaderPlain";
import FooterPlain from "@/component/v3/FooterPlain";
import QuoteOfflinePaymentLinkSection from "@/component/v4/QuoteOfflinePaymentLinkSection";

export default function OfflinePaymentLink() {
  return (
    <>
      <Head>
        <title>This Purchase Needs Personal Assistance | BimaKavach</title>
        <meta
          name="description"
          content="This policy is not available for immediate purchase, right now. Do not worry - we can send you a payment link to complete your purchase."
        />
        <meta name="robots" content="noindex" />
      </Head>
      <HeaderPlain />
      <QuoteOfflinePaymentLinkSection />
      <FooterPlain />
    </>
  );
}
