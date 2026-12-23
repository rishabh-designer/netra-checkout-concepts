import type { ProductId } from "@/lib/products";

export type PropertyId = Extract<ProductId, "flop" | "mbd" | "mlop" | "office" | "marine" | "pl" | "crime">;

/** What differs between the Property products' pages. Marine, Product
 *  Liability and Crime are here too: they are built the same way. */
export const PROPERTY: Record<PropertyId, { base: string; name: string; subtitle: string; covered: string[] }> = {
  flop: {
    base: "/fire-loss-of-profit-insurance",
    name: "Fire Loss of Profit Insurance",
    subtitle: "Protects business income when fire damages business",
    covered: ["Covers loss of gross profit", "Covers standing charges", "Covers salaries and rent", "Covers loan interest", "Covers extra working costs", "Covers fire and allied perils"],
  },
  mbd: {
    base: "/machinery-breakdown-insurance",
    name: "Machinery Breakdown Insurance",
    subtitle: "Protects businesses when machines break down from internal or electrical issues",
    covered: ["Covers electrical breakdown", "Covers mechanical breakdown", "Covers short circuits", "Covers operator error", "Covers faulty design and material", "Covers repair and replacement"],
  },
  mlop: {
    base: "/machinery-loss-of-profit-insurance",
    name: "Machinery Loss of Profit Insurance",
    subtitle: "Protects business income when machinery breaks down",
    covered: ["Covers loss of gross profit", "Covers standing charges", "Covers salaries and rent", "Covers loan interest", "Covers extra working costs", "Covers machinery breakdown"],
  },
  office: {
    base: "/office-package-insurance",
    name: "Office Package Insurance",
    subtitle: "Protects offices from multiple risks under a single policy",
    covered: ["Covers fire and allied perils", "Covers burglary and theft", "Covers electronic equipment", "Covers money in transit", "Covers public liability", "Covers glass breakage"],
  },
  marine: {
    base: "/marine-insurance",
    name: "Marine Insurance",
    subtitle: "Protects your business cargo in transit against loss, damage, and theft",
    covered: ["Covers road and rail transit", "Covers sea and air transit", "Covers damage to cargo", "Covers theft and pilferage", "Covers loading and unloading", "Covers fire and natural perils"],
  },
  pl: {
    base: "/product-liability-insurance",
    name: "Product Liability Insurance",
    subtitle: "Protects businesses when products cause third-party injury or damage",
    covered: ["Covers bodily injury claims", "Covers property damage claims", "Covers legal defence costs", "Covers court settlements", "Covers medical expenses", "Covers defective product claims"],
  },
  crime: {
    base: "/commercial-crime-insurance",
    name: "Crime Insurance",
    subtitle: "Protects businesses when theft or fraud causes financial losses",
    covered: ["Covers employee theft", "Covers forgery", "Covers computer fraud", "Covers funds transfer fraud", "Covers theft of money and goods", "Covers investigation costs"],
  },
};
