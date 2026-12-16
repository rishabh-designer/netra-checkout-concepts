import type { ContentOverlay } from "@/lib/overlay";
import type { GoldInquiryContent } from "@/types/goldInquiry";

/**
 * Workmen's Compensation over the D&O Quote Inquiry pages (src/mocks/goldInquiry.ts).
 * A DeepPartial: objects merge, arrays are restated whole. Hrefs are already
 * moved to /workmens-compensation-insurance before this applies.
 * Stub: product names only; the Copy phase fills in the rest.
 */
export const wcGoldInquiryOverlay: ContentOverlay<GoldInquiryContent> = {
  breadcrumb: [
    { label: "HOME", href: "/workmens-compensation-insurance" },
    { label: "WORKMEN'S COMPENSATION INSURANCE", href: "/workmens-compensation-insurance" },
    { label: "LIVE QUOTES", href: "/workmens-compensation-insurance/quotes" },
    { label: "REQUEST PERSONALISED QUOTE" },
  ],
  // The quote's own detail is its Policy Period (the cards show it in
  // place of the Sum Insured).
  inquiry: { policyValue: "Workmen's Compensation Insurance", sumInsuredLabel: "Policy Period" },
};
