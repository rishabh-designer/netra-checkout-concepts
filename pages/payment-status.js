import React from "react";
import Head from "next/head";
import PaymentSection from "@/component/v4/PaymentSection";
import usePaymentStatus from "@/component/v4/PaymentSection/usePaymentStatus";

export default function PaymentStatus() {
  const { sectionProps } = usePaymentStatus();

  return (
    <>
      <Head>
        <title>Payment Status | BimaKavach</title>
        <meta name="description" content="" />
        <meta name="robots" content="noindex" />
      </Head>
      <PaymentSection {...sectionProps} />
    </>
  );
}
