import React from "react";
import Head from "next/head";
import HomeHeader from "@/component/v4/HomeHeader";
import Footer from "@/component/v3/Footer";
import AboutHeroSection from "@/component/v4/About/HeroSection";
import AboutMissionSection from "@/component/v4/About/MissionSection";
import AboutExpertiseSection from "@/component/v4/About/ExpertiseSection";
import AboutLocationSection from "@/component/v4/About/LocationSection";

const aboutPageSchema = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  "@id": "https://www.bimakavach.com/about/#webpage",
  url: "https://www.bimakavach.com/about/",
  name: "About BimaKavach | AI-Driven Business Insurance Platform",
  description:
    "BimaKavach is an AI-driven insurance platform offering 20+ commercial policies for Indian SMEs and enterprises. AI-powered risk and gap analysis built in.",
  image:
    "https://images.bimakavach.com/2026/common/open-graph/bimakavach-home.webp",
  isPartOf: {
    "@id": "https://www.bimakavach.com/#website",
  },
  about: {
    "@id": "https://www.bimakavach.com/#organization",
  },
  publisher: {
    "@id": "https://www.bimakavach.com/#organization",
  },
};

export default function AboutUs() {
  return (
    <>
      <Head>
        <title>About BimaKavach | AI-Driven Business Insurance Platform</title>
        <meta
          name="description"
          content="BimaKavach is an AI-driven insurance platform offering 20+ commercial policies for Indian SMEs and enterprises. AI-powered risk and gap analysis built in."
        />
        <meta
          name="keywords"
          content="business insurance, Commercial insurance,  business insurance policies"
        />
        <link rel="canonical" href="https://www.bimakavach.com/about/" />

        <meta property="og:url" content="https://www.bimakavach.com/about/" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="About BimaKavach | AI-Driven Business Insurance Platform" />
        <meta
          property="og:description"
          content="BimaKavach is an AI-driven insurance platform offering 20+ commercial policies for Indian SMEs and enterprises. AI-powered risk and gap analysis built in."
        />
        <meta
          property="og:image"
          content="https://images.bimakavach.com/2026/common/open-graph/bimakavach-home.webp"
        />

        <meta name="twitter:card" content="summary_large_image" />
        <meta property="twitter:domain" content="bimakavach.com" />
        <meta
          property="twitter:url"
          content="https://www.bimakavach.com/about/"
        />
        <meta name="twitter:title" content="About BimaKavach | AI-Driven Business Insurance Platform" />
        <meta
          name="twitter:description"
          content="BimaKavach is an AI-driven insurance platform offering 20+ commercial policies for Indian SMEs and enterprises. AI-powered risk and gap analysis built in."
        />
        <meta
          name="twitter:image"
          content="https://images.bimakavach.com/2026/common/open-graph/bimakavach-home.webp"
        />
        <script
          key="about-page-json-ld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(aboutPageSchema).replace(/</g, "\\u003c"),
          }}
        />
      </Head>
      <HomeHeader />
      <AboutHeroSection />
      <AboutMissionSection />
      <AboutExpertiseSection />
      <AboutLocationSection />
      <Footer />
    </>
  );
}
