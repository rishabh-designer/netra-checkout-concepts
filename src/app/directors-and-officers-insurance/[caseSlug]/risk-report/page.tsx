import { getRiskReportContent } from "@/lib/api/riskReport";
import { getQuotesPageContent } from "@/lib/api/quotesPage";
import { RiskReportView } from "@/components/features/risk-report/RiskReportView";

/**
 * The Customised Risk Report (Case A's View Risk Report), opened in its own
 * tab: the report as a document viewer, with Download, Send to Inbox and
 * Send to WhatsApp floating at the foot. Server Component: fetches the copy
 * (and Mail Quotes' email check), then hands off to <RiskReportView>.
 */
export default async function RiskReportPage({ params }: { params: Promise<{ caseSlug: string }> }) {
  const { caseSlug } = await params;
  const [content, quotes] = await Promise.all([getRiskReportContent(), getQuotesPageContent()]);
  return <RiskReportView content={content} mailQuotes={quotes.mailQuotes} quotesHref={`/directors-and-officers-insurance/${caseSlug}/quotes`} />;
}
