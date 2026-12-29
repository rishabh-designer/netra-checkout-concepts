import React, { useContext } from "react";
import Head from "next/head";

import GetInRecommendationSection from "@/component/v3/BimaSalaah/GetInRecommendationSection";
import StateContext from "@/StateContext";

export default function GetInRecommendation() {
  const { recommendationError } = useContext(StateContext);

  return (
    <>
      <Head>
        <title>BimaSalaah | Simplifying Business Insurance in India</title>
        <meta
          name="description"
          content="Bima Salaah by BimaKavach offers free, AI-powered insurance consultation. Get personalised policy recommendations based on risk and gap analysis online today."
        />
      </Head>
      <GetInRecommendationSection
        error={recommendationError}
      />
    </>
  );
}
