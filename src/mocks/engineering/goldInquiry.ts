import { deepMerge, type ContentOverlay } from "@/lib/overlay";
import { ENGINEERING, type EngineeringId } from "./products";
import { PROPERTY, type PropertyId } from "@/mocks/property/products";
import type { GoldInquiryContent } from "@/types/goldInquiry";

const FIGURE: Partial<Record<EngineeringId | PropertyId, string>> = { flop: "Gross Profit", mbd: "Machinery Value", mlop: "Gross Profit", office: "Sum Insured", marine: "Sum Insured", pl: "Sum Insured", crime: "Sum Insured" };

/** An Engineering or Property product's thank-you page (src/mocks/goldInquiry.ts). */
const overlay = (id: EngineeringId | PropertyId): ContentOverlay<GoldInquiryContent> => (base) => {
  const { name, base: path } = { ...ENGINEERING, ...PROPERTY }[id];
  return deepMerge(base, {
    backLabel: "Back to Home",
    breadcrumb: [{ label: "HOME", href: path }, { label: name.toUpperCase(), href: path }, { label: "REQUEST QUOTE" }],
    // What the card's figure is, where it isn't a sum insured.
    inquiry: { policyValue: name, ...(FIGURE[id] && { sumInsuredLabel: FIGURE[id] }) },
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

export const propertyGoldInquiryOverlays = { flop: overlay("flop"), mbd: overlay("mbd"), mlop: overlay("mlop"), office: overlay("office"), marine: overlay("marine"), pl: overlay("pl"), crime: overlay("crime") };
