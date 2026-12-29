import React from "react";
import Head from "next/head";

import HomeHeader from "@/component/v4/HomeHeader";
import Footer from "@/component/v3/Footer";
import ContactHeroSection from "@/component/v4/Contact/HeroSection";

const contactPageSchema = {
  "@context": "https://schema.org",
  "@type": "ContactPage",
  "@id": "https://www.bimakavach.com/contact/#webpage",
  url: "https://www.bimakavach.com/contact/",
  name: "Contact BimaKavach | Insurance Help Across India",
  description:
    "Connect with BimaKavach for insurance queries, quotes, claims or support. Find our offices in Bengaluru, Indore, Mumbai, Gurgaon, and Ahmedabad.",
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

export default function ContactUs() {
  return (
    <>
      <Head>
        <title>Contact BimaKavach | Insurance Help Across India</title>
        <meta
          name="description"
          content="Connect with BimaKavach for insurance queries, quotes, claims or support. Find our offices in Bengaluru, Indore, Mumbai, Gurgaon, and Ahmedabad."
        />
        <meta
          name="keywords"
          content="Business Insurance, Commercial Insurance, Engineering Insurance, Liability Insurance, Marine Insurance, Property Insurance, Asset Insurance, Group Health Insurance"
        />
        <link rel="canonical" href="https://www.bimakavach.com/contact/" />

        <meta property="og:url" content="https://www.bimakavach.com/contact/" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Contact BimaKavach | Insurance Help Across India" />
        <meta
          property="og:description"
          content="Connect with BimaKavach for insurance queries, quotes, claims or support. Find our offices in Bengaluru, Indore, Mumbai, Gurgaon, and Ahmedabad."
        />
        <meta
          property="og:image"
          content="https://images.bimakavach.com/2026/common/open-graph/bimakavach-home.webp"
        />

        <meta name="twitter:card" content="summary_large_image" />
        <meta property="twitter:domain" content="bimakavach.com" />
        <meta
          property="twitter:url"
          content="https://www.bimakavach.com/contact/"
        />
        <meta name="twitter:title" content="Contact BimaKavach | Insurance Help Across India" />
        <meta
          name="twitter:description"
          content="Connect with BimaKavach for insurance queries, quotes, claims or support. Find our offices in Bengaluru, Indore, Mumbai, Gurgaon, and Ahmedabad."
        />
        <meta
          name="twitter:image"
          content="https://images.bimakavach.com/2026/common/open-graph/bimakavach-home.webp"
        />
        <script
          key="contact-page-json-ld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(contactPageSchema).replace(/</g, "\\u003c"),
          }}
        />
      </Head>
      <HomeHeader />
      <ContactHeroSection />
      <Footer />
    </>
  );
}
