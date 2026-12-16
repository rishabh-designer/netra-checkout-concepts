import { getRiskReportContent } from "@/lib/api/riskReport";
import { getQuotesPageContent } from "@/lib/api/quotesPage";
import { redirect } from "next/navigation";
import { getProduct, quotesHref, type ProductId } from "@/lib/products";
import { RiskReportView } from "@/components/features/risk-report/RiskReportView";

export interface ProductRiskReportPageProps {
  product: ProductId;
  caseSlug: string;
}

/**
 * ProductRiskReportPage — the Customised Risk Report (Case A's View Risk
 * Report), opened in its own tab: the report as a document viewer, with
 * Download, Send to Inbox and Send to WhatsApp floating at the foot. Server
 * Component: fetches the copy (and Mail Quotes' email check), then hands off
 * to <RiskReportView>. A product without the report (Workmen's
 * Compensation: no Netra) sends the link on to the case's quotes.
 * Usage: <ProductRiskReportPage product="wc" caseSlug="case-a" />
 */
export async function ProductRiskReportPage({ product, caseSlug }: ProductRiskReportPageProps) {
  if (!getProduct(product).features.riskReport) redirect(quotesHref(product, caseSlug));
  const [content, quotes] = await Promise.all([getRiskReportContent(product), getQuotesPageContent(product)]);
  return <RiskReportView content={content} mailQuotes={quotes.mailQuotes} quotesHref={quotesHref(product, caseSlug)} />;
}
