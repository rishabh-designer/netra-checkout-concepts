/**
 * The flow's cases, shared by server and client code (no React here).
 */

/** The A/B/C outcome resolved from the typed company name: each has its own
 *  research, quotes and Gold Quote. */
export type QuoteCaseId = "A" | "B" | "C";

/** D&O's cases: A to C (new customers), or D, an existing customer found
 *  by their phone number, who runs on Case A's research and quotes with
 *  their own details. */
export type DoCaseId = QuoteCaseId | "D";

/** A flow's case as its pages and the saved flow carry it: D&O's A to D, or
 *  Workmen's Compensation's two (a product without Netra): E, a new
 *  customer (as D&O's Case C: unscored, nothing researched), and F, an
 *  existing customer (as D&O's Case D, on Case C's quotes). Fire's G and H
 *  behave as E and F, as do Engineering's: I/J (CAR), K/L (EAR), M/N (CPM), and
 *  Property's: O/P (FLOP), Q/R (MBD), S/T (MLOP), U/V (Office); Marine's: W/X; Product Liability's:
 *  Y/Z; Crime's: AA/AB. Which cases a
 *  product has: PRODUCTS[id].cases (src/lib/products.ts). */
export type FlowCaseId = DoCaseId | "E" | "F" | "G" | "H" | "I" | "J" | "K" | "L" | "M" | "N" | "O" | "P" | "Q" | "R" | "S" | "T" | "U" | "V" | "W" | "X" | "Y" | "Z" | "AA" | "AB";

const NEW_WITHOUT_NETRA: FlowCaseId[] = ["E", "G", "I", "K", "M", "O", "Q", "S", "U", "W", "Y", "AA"];
const EXISTING_WITHOUT_NETRA: FlowCaseId[] = ["F", "H", "J", "L", "N", "P", "R", "T", "V", "X", "Z", "AB"];

/** The D&O case a flow case behaves as (E as C, F as D): checkout's
 *  per-case fields, the existing-customer shortcuts. */
export const mirrorCase = (id: FlowCaseId): DoCaseId =>
  NEW_WITHOUT_NETRA.includes(id) ? "C" : EXISTING_WITHOUT_NETRA.includes(id) ? "D" : (id as DoCaseId);

/** An existing customer (D, F): their details are on file. */
export const isExistingCustomer = (id: FlowCaseId | undefined) => !!id && mirrorCase(id) === "D";

/** The case whose research, quotes and Gold Quote a flow runs on: D runs on
 *  A's; the products without Netra (nothing scored) on C's. */
export const dataCase = (id: FlowCaseId): QuoteCaseId => {
  if (id === "D") return "A";
  const mirrored = mirrorCase(id);
  return mirrored === "D" ? "C" : mirrored;
};
