import React from "react";
import Head from "next/head";
import dynamic from "next/dynamic";

import Header from "@/component/v3/Header";

import EmailVerifySection from "@/component/v3/EmailVerifySection";

export default function directors_and_officers_flow() {
  return (
    <>
      <Head>
        <title>Email Verify | BimaKavach</title>
        <meta
          name="description"
          content=""
        />
        <meta name="robots" content="noindex" />
      </Head>
      <Header />
      <EmailVerifySection />
    </>
  );
}
