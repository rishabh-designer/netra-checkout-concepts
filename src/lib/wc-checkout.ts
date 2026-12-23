import type { WcPathId } from "@/types/checkout";

/**
 * Workmen's Compensation's buy popup ("Just a Few More Details") answers,
 * kept in the flow's checkout values ("1" yes, "0" no): they pick which
 * checkout path runs.
 */
export const WC_SOLE_PROPRIETOR_KEY = "wcSoleProprietor";
export const WC_GST_CERTIFICATE_KEY = "wcGstCertificate";

export interface WcBuyAnswers {
  soleProprietor: boolean;
  /** Asked only of a sole proprietor. */
  gstCertificate: boolean;
  /** The product's own questions, by key. */
  extra?: Record<string, string>;
}

/** The answers as checkout values (they reset the checkout for a new buy). */
export const wcBuyValues = (a: WcBuyAnswers): Record<string, string> => ({
  ...a.extra,
  [WC_SOLE_PROPRIETOR_KEY]: a.soleProprietor ? "1" : "0",
  [WC_GST_CERTIFICATE_KEY]: a.soleProprietor && a.gstCertificate ? "1" : "0",
});

/** The path the answers pick. Not a sole proprietor (or a cold open, never
 *  asked): the company path. */
export function wcPathOf(get: (key: string) => string): WcPathId {
  if (get(WC_SOLE_PROPRIETOR_KEY) !== "1") return "company";
  return get(WC_GST_CERTIFICATE_KEY) === "1" ? "tradeGst" : "proprietor";
}

/** Who the policy is for, by path: the company, the trade name, or a sole
 *  proprietor's own name. Checkout's summary and the success page both read
 *  this key. */
export function wcHolderKey(path: WcPathId): "companyName" | "tradeName" | "fullName" {
  return path === "company" ? "companyName" : path === "tradeGst" ? "tradeName" : "fullName";
}
