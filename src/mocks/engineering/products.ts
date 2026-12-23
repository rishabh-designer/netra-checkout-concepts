import type { ProductId } from "@/lib/products";

export type EngineeringId = Extract<ProductId, "car" | "ear" | "cpm">;

/** What differs between the three Engineering products' pages. */
export const ENGINEERING: Record<EngineeringId, { base: string; name: string; subtitle: string; covered: string[] }> = {
  car: {
    base: "/contractors-all-risk-insurance",
    name: "Contractor's All Risk Insurance",
    subtitle: "Protects contractors when construction projects cause damage or injury",
    covered: ["Covers damage to the works", "Covers fire and lightning", "Covers storms and floods", "Covers theft from site", "Covers third party injury", "Covers surrounding property"],
  },
  ear: {
    base: "/erection-all-risk-insurance",
    name: "Erection All Risk Insurance",
    subtitle: "Protects contractors when equipment setup causes damage or injury",
    covered: ["Covers damage during erection", "Covers testing and commissioning", "Covers fire and lightning", "Covers storms and floods", "Covers third party injury", "Covers theft from site"],
  },
  cpm: {
    base: "/contractors-plant-and-machinery-insurance",
    name: "Contractor's Plant & Machinery Insurance",
    subtitle: "Protects contractors when construction equipment gets damaged",
    covered: ["Covers accidental damage", "Covers fire and lightning", "Covers overturning", "Covers theft and burglary", "Covers storms and floods", "Covers riots and malicious damage"],
  },
};
