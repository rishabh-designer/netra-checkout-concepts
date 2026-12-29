import { ProductRiskReportPage } from "@/components/features/product-routes/ProductRiskReportPage";

/** The Customised Risk Report, in its own tab (shared: <ProductRiskReportPage>). */
export default async function RiskReportPage({ params }: { params: Promise<{ caseSlug: string }> }) {
  const { caseSlug } = await params;
  return <ProductRiskReportPage product="cgl" caseSlug={caseSlug} />;
}
