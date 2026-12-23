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
 *  behave as E and F. Which cases a
 *  product has: PRODUCTS[id].cases (src/lib/products.ts). */
export type FlowCaseId = DoCaseId | "E" | "F" | "G" | "H";

/** The D&O case a flow case behaves as (E as C, F as D): checkout's
 *  per-case fields, the existing-customer shortcuts. */
export const mirrorCase = (id: FlowCaseId): DoCaseId => (id === "E" || id === "G" ? "C" : id === "F" || id === "H" ? "D" : id);

/** An existing customer (D, F): their details are on file. */
export const isExistingCustomer = (id: FlowCaseId | undefined) => !!id && mirrorCase(id) === "D";

/** The case whose research, quotes and Gold Quote a flow runs on: D runs on
 *  A's; E and F (no Netra, so nothing scored) on C's. */
export const dataCase = (id: FlowCaseId): QuoteCaseId =>
  id === "D" ? "A" : id === "E" || id === "F" || id === "G" || id === "H" ? "C" : id;
