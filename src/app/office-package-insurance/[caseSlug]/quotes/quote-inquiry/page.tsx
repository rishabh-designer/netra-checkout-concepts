import { ProductQuoteInquiryPage } from "@/components/features/product-routes/ProductQuoteInquiryPage";

/** The Quote Request page, an offline quote's Get Quote (shared: <ProductQuoteInquiryPage>). */
export default async function QuoteInquiryPage({ params }: { params: Promise<{ caseSlug: string }> }) {
  const { caseSlug } = await params;
  return <ProductQuoteInquiryPage product="office" caseSlug={caseSlug} variant="quote" />;
}
