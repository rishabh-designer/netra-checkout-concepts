import React from "react";

import ProductFaqSection from "@/component/v3/ProductElements/ProductFaqSection";

const CLAIMS_FAQ = [
  {
    title: "What is BimaKavach and how does it work?",
    content:
      "<p>BimaKavach is a platform designed to help businesses buy business insurance online or offline.</p><p>If you prefer the online route, simply answer a few questions, get quotes from top insurers, and make your purchase within minutes.</p><p>If you prefer offline assistance, share your business details with one of our Bima Experts, who will provide quotes, guide you through the process, and help you complete the payment and purchase.</p>",
  },
  {
    title: "What types of insurance do you offer for businesses?",
    content:
      "At BimaKavach, we offer a wide variety of corporate insurance policy options to cater to your business needs, including commercial business insurance, Property Insurance, Marine Insurance, Engineering Insurance, and corporate insurance policy for employees.",
  },
  {
    title: "How can BimaKavach help my business save on insurance?",
    content:
      "We help your business save money by providing tailored business insurance quotes from over 25 of India's leading commercial insurance companies. You can compare multiple quotes and choose the most affordable option based on the coverage you need, ensuring the best value for your business, especially if you are looking for small business insurance.",
  },
  {
    title:
      "Are there any extra fees for using BimaKavach, or is the service free?",
    content:
      "Our service is completely free. You pay the premium quoted by the insurer, and you pay it directly to the insurer. BimaKavach adds no platform fee, broker charge, or hidden cost.",
  },
  {
    title: "Is the commercial insurance process fully digital?",
    content:
      "Yes, the commercial insurance process is fully digital for 9 of our products, allowing you to get insured quickly and easily. For other products that require more detailed information, the process is semi-digital, where you still enjoy a streamlined experience with the support of our Bima Experts to guide you through the steps.",
  },
  {
    title: "What makes BimaKavach different from other insurance platforms?",
    content:
      "<p>BimaKavach stands out because we offer fast insurance for businesses. We focus on delivering speed, savings, and service. Through our online platform, you can get quotes in seconds and coverage in minutes.</p><p>Once you get quotes, you can compare quotes to find the best small business insurance cost and coverage for your needs.</p><p>After buying the policy, you are assigned a dedicated Relationship Manager who will help you with claims and service. We handle your business insurance so you can focus on what matters - growing your business.</p>",
  },
  {
    title: "How do I get started with BimaKavach?",
    content:
      "Getting started with BimaKavach is simple. You can either get a retail insurance quote online by answering a few questions, or speak to one of our Bima Experts, who will help you understand your business's insurance needs and provide you with a tailored quote.",
  },
  {
    title:
      "What documents and business details will I need to share to get a quote or buy a policy through BimaKavach?",
    content: `Requirements vary by product, but insurers usually ask for:
      <ul>
      <li>Basic company information, including key financial figures such as turnover and profit.</li>
      <li>The type of customers or clients your business serves.</li>
      <li>Details of any past or existing insurance policies.</li>
      <li>A summary of claims or incident history, typically for the last three to five years.</li>
      </ul>`,
  },
  {
    title: "How do I make a claim and how long does it take to process?",
    content:
      "To make a claim, you can reach out to your Relationship Manager, who will handle the claim process for you. The time it takes to process your claim depends on the type of insurance product you have and the insurer you have chosen. However, we work closely with you to ensure a smooth and timely resolution.",
  },
];

export default function ClaimsFaqSection() {
  return <ProductFaqSection faqProduct={CLAIMS_FAQ} headingPrefix="Claims" />;
}
