import React, { useEffect, useContext, useRef } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import StateContext from "../StateContext";

import HeaderPlain from "@/component/v3/HeaderPlain";
import ThankYouSection from "@/component/v4/ThankYouSection";
import FooterPlain from "@/component/v3/FooterPlain";
import { trackThankYouVisited } from "@/utils/analytics/mixpanel";

export default function ThankYou() {
  const router = useRouter();
  const { currentProduct, selectedInsurer } = useContext(StateContext);
  const { limitOfLiabilityValue } = useContext(StateContext);
  const thankYouVisitedTracked = useRef(false);

  useEffect(() => {
    document.body.classList.add("userFlowBody");
  }, []);

  useEffect(() => {
    if (thankYouVisitedTracked.current) return;

    trackThankYouVisited(currentProduct);
    thankYouVisitedTracked.current = true;
  }, [currentProduct]);

  const showInsurer =
    router.query.status == "failed"
      ? false
      : selectedInsurer &&
      selectedInsurer?.premium &&
      router.query.status == "progress";

  return (
    <>
      <Head>
        <title>Thank You | BimaKavach</title>
        <meta name="description" content="" />
        <meta name="robots" content="noindex" />
      </Head>
      {/* <HeaderPlain /> */}
      <ThankYouSection showInsurer={showInsurer} />
      {/* <FooterPlain /> */}
    </>
  );
}
