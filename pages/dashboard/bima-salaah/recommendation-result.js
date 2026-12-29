import React from "react";
import Head from "next/head";

import DashboardHeader from "@/component/new-components/DashboardHeader";
import NavigationBar from "@/component/new-components/NavigationBar";
import RecommendationResultSection from "@/component/v3/BimaSalaah/RecommendationResultSection";

import dashboardStyle from "../DashboardPage.module.css";
import overviewStyles from "@/component/new-components/PoliciesOverview/PoliciesOverview.module.css";

export default function DashboardRecommendationResult() {
  return (
    <>
      <Head>
        <title>Bima Salaah Recommendation Result | BimaKavach</title>
        <meta name="robots" content="noindex" />
      </Head>
      <main className={dashboardStyle.dashboardPage}>
        <DashboardHeader />
        <NavigationBar />
        <RecommendationResultSection
          redirectPath="/dashboard"
          isDashboard
        />
      </main>
    </>
  );
}
