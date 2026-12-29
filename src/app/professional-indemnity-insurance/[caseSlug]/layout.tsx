import type { ReactNode } from "react";
import { caseIdsFor, caseSlug } from "@/lib/case-route";
import { ProductCaseLayout } from "@/components/features/product-routes/ProductCaseLayout";

export function generateStaticParams() {
  // This product's cases only (D&O: A to D; E&O: A to D, as D&O).
  return caseIdsFor("eo").map((id) => ({ caseSlug: caseSlug(id) }));
}

/** Every page after the landing carries its case in the URL (/professional-indemnity-insurance/case-b/quotes, …). */
export default async function CaseLayout({ children, params }: { children: ReactNode; params: Promise<{ caseSlug: string }> }) {
  const { caseSlug: slug } = await params;
  return (
    <ProductCaseLayout product="eo" caseSlug={slug}>
      {children}
    </ProductCaseLayout>
  );
}
