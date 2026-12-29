"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import Head from "next/head";
import dynamic from "next/dynamic";

import Header from "@/component/v3/Header";
import Footer from "@/component/v3/Footer";
import ClaimReceiptSection from "@/component/v3/ClaimReceiptSection";


export default function ClaimReceipt() {
  const router = useRouter();
  const [claimReceipt, setClaimReceipt] = React.useState(null);

  useEffect(() => {
    const claimData = JSON.parse(sessionStorage.getItem("claimData") || "{}");
    setClaimReceipt(claimData);

    if (!claimData.id) {
      router.push("/");
    }
  }, []);

  return (
    <>
      <Head>
        <title>Claim Receipt | BimaKavach</title>
        <meta name="description" content="" />
        <meta name="robots" content="noindex" />
      </Head>
      <Header active="Claims" />
      {claimReceipt && (
        <ClaimReceiptSection
          IdOfClaim={"BK_CL_" + claimReceipt?.id}
          iconOfPolicy={claimReceipt?.product?.image}
          nameOfPolicy={claimReceipt?.product?.name}
          numberOfPolicy={claimReceipt?.policy_number}
          nameOfCompany={claimReceipt?.company_name}
        />
      )}
      <Footer />
    </>
  );
}
