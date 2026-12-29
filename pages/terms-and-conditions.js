import React from "react";
import Head from "next/head";

import HomeHeader from "@/component/v4/HomeHeader";
import Footer from "@/component/v3/Footer";
import TermsPage from "@/component/v4/TermsPage";

import {
  Introduction,
  Communications,
  Purchases,
  ContestsSweepstakesAndPromotions,
  Content,
  ProhibitedUses,
  Analytics,
  NoUseByMinors,
  Accounts,
  IntellectualProperty,
  CopyrightPolicy,
  ErrorReportingAndFeedback,
  LinksToOtherWebsites,
  DisclaimerOfWarranty,
  LimitationOfLiability,
  Termination,
  GoverningLaw,
  ChangesToService,
  AmendmentsToTerms,
  WaiverAndSeverability,
  Acknowledgement,
  ContactUs,
} from "@/staticData/v3/terms-and-conditions";

const sections = [
  "Introduction",
  "Communications",
  "Purchases",
  "ContestsSweepstakesAndPromotions",
  "Content",
  "ProhibitedUses",
  "Analytics",
  "NoUseByMinors",
  "Accounts",
  "IntellectualProperty",
  "CopyrightPolicy",
  "ErrorReportingAndFeedback",
  "LinksToOtherWebsites",
  "DisclaimerOfWarranty",
  "LimitationOfLiability",
  "Termination",
  "GoverningLaw",
  "ChangesToService",
  "AmendmentsToTerms",
  "WaiverAndSeverability",
  "Acknowledgement",
  "ContactUs",
];

const TermsAndConditions = () => {
  return (
    <>
      <Head>
        <title>Terms of Use | BimaKavach | Business Insurance India</title>
        <meta
          name="description"
          content="Understand the terms governing use of the BimaKavach insurance platform. Covers usage rights, disclaimers, warranties, cancellations, and liability in India."
        />
        <link
          rel="canonical"
          href="https://www.bimakavach.com/terms-and-conditions/"
        />

        <meta
          property="og:url"
          content="https://www.bimakavach.com/terms-and-conditions/"
        />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Terms of Use | BimaKavach | Business Insurance India" />
        <meta
          property="og:description"
          content="Understand the terms governing use of the BimaKavach insurance platform. Covers usage rights, disclaimers, warranties, cancellations, and liability in India."
        />
        <meta
          property="og:image"
          content="https://images.bimakavach.com/2026/common/open-graph/bimakavach-home.webp"
        />

        <meta name="twitter:card" content="summary_large_image" />
        <meta property="twitter:domain" content="bimakavach.com" />
        <meta
          property="twitter:url"
          content="https://www.bimakavach.com/terms-and-conditions/"
        />
        <meta
          name="twitter:title"
          content="Terms of Use | BimaKavach | Business Insurance India"
        />
        <meta
          name="twitter:description"
          content="Understand the terms governing use of the BimaKavach insurance platform. Covers usage rights, disclaimers, warranties, cancellations, and liability in India."
        />
        <meta
          name="twitter:image"
          content="https://images.bimakavach.com/2026/common/open-graph/bimakavach-home.webp"
        />
      </Head>
      <HomeHeader />
      <TermsPage
        title="Terms & Conditions"
        breadcrumbLabel="Terms & Conditions"
        sections={sections}
      >
        <Introduction />
        <Communications />
        <Purchases />
        <ContestsSweepstakesAndPromotions />
        <Content />
        <ProhibitedUses />
        <Analytics />
        <NoUseByMinors />
        <Accounts />
        <IntellectualProperty />
        <CopyrightPolicy />
        <ErrorReportingAndFeedback />
        <LinksToOtherWebsites />
        <DisclaimerOfWarranty />
        <LimitationOfLiability />
        <Termination />
        <GoverningLaw />
        <ChangesToService />
        <AmendmentsToTerms />
        <WaiverAndSeverability />
        <Acknowledgement />
        <ContactUs />
      </TermsPage>
      <Footer />
    </>
  );
};

export default TermsAndConditions;
