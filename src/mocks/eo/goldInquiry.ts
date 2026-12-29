import type { ContentOverlay } from "@/lib/overlay";
import type { GoldInquiryContent } from "@/types/goldInquiry";

/** E&O over the Quote Inquiry pages (src/mocks/goldInquiry.ts). */
export const eoGoldInquiryOverlay: ContentOverlay<GoldInquiryContent> = {
  breadcrumb: [
    { label: "HOME", href: "/professional-indemnity-insurance" },
    { label: "PROFESSIONAL INDEMNITY INSURANCE", href: "/professional-indemnity-insurance" },
    { label: "LIVE QUOTES", href: "/professional-indemnity-insurance/quotes" },
    { label: "REQUEST PERSONALISED QUOTE" },
  ],
  inquiry: { policyValue: "Professional Indemnity Insurance", sumInsuredLabel: "Limit of Liability" },
};
