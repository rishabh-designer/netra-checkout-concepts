import React from "react";
import Head from "next/head";

import HeaderPlain from "@/component/v3/HeaderPlain";
import SignDocumentSection from "@/component/v3/BIDashboard/QuoteMandateElements/SignDocumentSection";
import { SINGED_DOCUMENT_TYPE } from "@/utils";

const SignQuote = () => {
  return (
    <>
      <Head>
        <title>Sign Quote | BimaKavach</title>
        <meta name="description" content="" />
        <meta name="robots" content="noindex" />
      </Head>
      <HeaderPlain talkExpert="true" />
      <SignDocumentSection documentType={SINGED_DOCUMENT_TYPE.QUOTE} title="Quote" />
    </>
  );
};

export default SignQuote;
