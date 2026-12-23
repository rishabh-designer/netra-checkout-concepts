import { ProductQuoteInquiryPage } from "@/components/features/product-routes/ProductQuoteInquiryPage";

/** The Personalised Quote request page, Case B (shared: <ProductQuoteInquiryPage>). */
export default async function PersonalisedQuoteInquiryPage({ params }: { params: Promise<{ caseSlug: string }> }) {
  const { caseSlug } = await params;
  return <ProductQuoteInquiryPage product="fire" caseSlug={caseSlug} />;
}
