import type { ContentOverlay } from "@/lib/overlay";
import type { GoldInquiryContent } from "@/types/goldInquiry";

/** CGL over the Quote Inquiry pages (src/mocks/goldInquiry.ts). */
export const cglGoldInquiryOverlay: ContentOverlay<GoldInquiryContent> = {
  breadcrumb: [
    { label: "HOME", href: "/general-liability-insurance" },
    { label: "COMMERCIAL GENERAL LIABILITY INSURANCE", href: "/general-liability-insurance" },
    { label: "LIVE QUOTES", href: "/general-liability-insurance/quotes" },
    { label: "REQUEST PERSONALISED QUOTE" },
  ],
  inquiry: { policyValue: "Commercial General Liability Insurance", sumInsuredLabel: "Limit of Liability" },
};
