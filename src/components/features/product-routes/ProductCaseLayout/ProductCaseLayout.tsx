import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { getProductPageContent } from "@/lib/api/productPage";
import { caseFromSlug } from "@/lib/case-route";
import type { ProductId } from "@/lib/products";
import { isExistingCustomer, mirrorCase } from "@/lib/cases";
import { CaseSync } from "@/components/features/CaseSync";

export interface ProductCaseLayoutProps {
  product: ProductId;
  caseSlug: string;
  children: ReactNode;
}

/**
 * ProductCaseLayout — every page after a product's landing carries its case
 * in the URL (/<product>/case-b/quotes, …/case-d/… for an existing
 * customer), so any page of any case can be opened straight from a link.
 * Another product's case (case-e on D&O, case-a on Workmen's Compensation)
 * is a 404.
 * <CaseSync> swaps in that case's demo company when the saved flow is for
 * another case (or there is none). Server Component.
 * Usage: <ProductCaseLayout product="wc" caseSlug={slug}>{children}</ProductCaseLayout>
 */
export async function ProductCaseLayout({ product, caseSlug, children }: ProductCaseLayoutProps) {
  // Only this product's cases (D&O: A to D; Workmen's Compensation: E, F).
  const caseId = caseFromSlug(caseSlug, product);
  if (!caseId) notFound();
  const content = await getProductPageContent(product);
  // An existing customer (D, F) has no name to match: their first company.
  // A new one: the demo company of its case (E's is Case C's).
  const demoName = isExistingCustomer(caseId)
    ? (content.quoteModal.returningCustomer.companies[0]?.name ?? "")
    : (content.quoteModal.caseMatches.find((m) => m.caseId === mirrorCase(caseId))?.canonicalName ?? "");
  return <CaseSync caseId={caseId} demoName={demoName}>{children}</CaseSync>;
}
