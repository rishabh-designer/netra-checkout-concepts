import { deepMerge, type ContentOverlay } from "@/lib/overlay";
import { ENGINEERING, type EngineeringId } from "./products";
import type { GoldInquiryContent } from "@/types/goldInquiry";

/** An Engineering product's thank-you page (src/mocks/goldInquiry.ts). */
const overlay = (id: EngineeringId): ContentOverlay<GoldInquiryContent> => (base) => {
  const { name, base: path } = ENGINEERING[id];
  return deepMerge(base, {
    backLabel: "Back to Home",
    breadcrumb: [{ label: "HOME", href: path }, { label: name.toUpperCase(), href: path }, { label: "REQUEST QUOTE" }],
    inquiry: { policyValue: name },
    quoteRequest: {
      steps: [
        "Our experts will ask insurers for your price",
        "Our IRDAI-certified Bima Expert will call you with the quotes",
        "Choose the one you want and we'll help you buy it",
      ],
    },
  });
};

export const engineeringGoldInquiryOverlays = { car: overlay("car"), ear: overlay("ear"), cpm: overlay("cpm") };
