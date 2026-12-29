import React from "react";
import Head from "next/head";

import HomeHeader from "@/component/v4/HomeHeader";
import Footer from "@/component/v3/Footer";
import TermsPage from "@/component/v4/TermsPage";

import {
  Introduction,
  Definitions,
  DataCollection,
  UsageOfCollectedData,
  RetentionOfInformationAndSharingOfCollectedData,
  CorrectionsUpdatesInUserData,
  CookiesAndLog,
  LinksToThirdPartyWebsites,
  ProtectionOfInformation,
  GrievanceRedressalMechanism,
} from "@/staticData/v3/privacy-policy";

const sections = [
  "Introduction",
  "Definitions",
  "DataCollection",
  "UsageOfCollectedData",
  "RetentionOfInformationAndSharingOfCollectedData",
  "CorrectionsUpdatesInUserData",
  "CookiesAndLog",
  "LinksToThirdPartyWebsites",
  "ProtectionOfInformation",
  "GrievanceRedressalMechanism",
];

const PrivacyPolicy = () => {
  return (
    <>
      <Head>
        <title>Privacy Policy | How BimaKavach Handles Your Data</title>
        <meta
          name="description"
          content="Understand how BimaKavach handles your data. Our Privacy Policy covers data collection, usage, storage, and your rights as a user of our insurance platform."
        />
        <link
          rel="canonical"
          href="https://www.bimakavach.com/privacy-policy/"
        />

        <meta
          property="og:url"
          content="https://www.bimakavach.com/privacy-policy/"
        />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Privacy Policy | How BimaKavach Handles Your Data" />
        <meta
          property="og:description"
          content="Understand how BimaKavach handles your data. Our Privacy Policy covers data collection, usage, storage, and your rights as a user of our insurance platform."
        />
        <meta
          property="og:image"
          content="https://images.bimakavach.com/2026/common/open-graph/bimakavach-home.webp"
        />

        <meta name="twitter:card" content="summary_large_image" />
        <meta property="twitter:domain" content="bimakavach.com" />
        <meta
          property="twitter:url"
          content="https://www.bimakavach.com/privacy-policy/"
        />
        <meta name="twitter:title" content="Privacy Policy | How BimaKavach Handles Your Data" />
        <meta
          name="twitter:description"
          content="Understand how BimaKavach handles your data. Our Privacy Policy covers data collection, usage, storage, and your rights as a user of our insurance platform."
        />
        <meta
          name="twitter:image"
          content="https://images.bimakavach.com/2026/common/open-graph/bimakavach-home.webp"
        />
      </Head>
      <HomeHeader />
      <TermsPage
        title="Privacy Policy"
        breadcrumbLabel="Privacy Policy"
        sections={sections}
      >
        <Introduction />
        <Definitions />
        <DataCollection />
        <UsageOfCollectedData />
        <RetentionOfInformationAndSharingOfCollectedData />
        <CorrectionsUpdatesInUserData />
        <CookiesAndLog />
        <LinksToThirdPartyWebsites />
        <ProtectionOfInformation />
        <GrievanceRedressalMechanism />
      </TermsPage>
      <Footer />
    </>
  );
};

export default PrivacyPolicy;
