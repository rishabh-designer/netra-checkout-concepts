import type { FlowCaseId } from "@/lib/cases";
import { PRODUCT_IDS, getProduct, type ProductId } from "@/lib/products";

/** D&O's root (the default product). Product-aware code uses getProduct(id).basePath. */
export const PRODUCT_BASE = getProduct("do").basePath;
/** D&O's cases. Product-aware code uses caseIdsFor(product). */
export const CASE_IDS: FlowCaseId[] = getProduct("do").cases.ids;

/** One product's cases (D&O: A to D; Workmen's Compensation: E and F). */
export const caseIdsFor = (product: ProductId): FlowCaseId[] => getProduct(product).cases.ids;

/** "B" → "case-b" (the URL segment). */
export const caseSlug = (id: FlowCaseId) => `case-${id.toLowerCase()}`;

/** "case-b" → "B"; anything else → undefined. Given a product, only that
 *  product's cases count ("case-e" is nothing on D&O). */
export function caseFromSlug(slug: string | undefined, product?: ProductId): FlowCaseId | undefined {
  const m = /^case-(a[ab]|[a-z])$/.exec(slug ?? "");
  const id = m ? (m[1].toUpperCase() as FlowCaseId) : undefined;
  return id && (!product || caseIdsFor(product).includes(id)) ? id : undefined;
}

/** Any product's base followed by /quotes or /checkout (no case yet). */
const CASELESS = new RegExp(
  `^(${PRODUCT_IDS.map((id) => getProduct(id).basePath).join("|")})/(quotes|checkout)(?=/|$|\\?)`,
);

/**
 * Puts the case into a product link, for any product:
 * "/directors-and-officers-insurance/quotes" → "/directors-and-officers-insurance/case-b/quotes",
 * "/workmens-compensation-insurance/checkout/billing" → "…/case-b/checkout/billing"
 * (quotes and checkout pages only; the landing and outside links pass through).
 */
export function withCase(href: string, id: FlowCaseId | undefined): string {
  if (!id) return href;
  return href.replace(CASELESS, (_, base: string, page: string) => `${base}/${caseSlug(id)}/${page}`);
}
