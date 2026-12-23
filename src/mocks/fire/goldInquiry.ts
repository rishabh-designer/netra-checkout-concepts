import type { ContentOverlay } from "@/lib/overlay";
import type { GoldInquiryContent } from "@/types/goldInquiry";

/** Fire over the Quote Inquiry pages (src/mocks/goldInquiry.ts). */
export const fireGoldInquiryOverlay: ContentOverlay<GoldInquiryContent> = {
  breadcrumb: [
    { label: "HOME", href: "/fire-insurance" },
    { label: "FIRE INSURANCE", href: "/fire-insurance" },
    { label: "LIVE QUOTES", href: "/fire-insurance/quotes" },
    { label: "REQUEST PERSONALISED QUOTE" },
  ],
  inquiry: { policyValue: "Fire Insurance" },
};
