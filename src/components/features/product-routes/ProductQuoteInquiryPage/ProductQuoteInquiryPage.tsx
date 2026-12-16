import { getGoldInquiryContent } from "@/lib/api/goldInquiry";
import { getQuotesPageContent } from "@/lib/api/quotesPage";
import { redirect } from "next/navigation";
import { getProduct, quotesHref, type ProductId } from "@/lib/products";
import { GoldInquiryView } from "@/components/features/gold-inquiry/GoldInquiryView";

export interface ProductQuoteInquiryPageProps {
  product: ProductId;
  caseSlug: string;
  /** "quote": the Quote Request page (an offline quote's Get Quote).
   *  Omitted: the Personalised Quote request page (Case B, after Request a
   *  Call or Enter Details). */
  variant?: "quote";
}

/**
 * ProductQuoteInquiryPage — the Gold Inquiry layout, for either request page.
 * Server Component: fetches its copy and the Quotes page content (header and
 * the other quotes), then hands off to the client <GoldInquiryView>. The
 * Personalised Quote page is Netra's (Case B): a product without Netra
 * (Workmen's Compensation) sends that link on to the case's quotes.
 * Usage: <ProductQuoteInquiryPage product="wc" caseSlug="case-b" variant="quote" />
 */
export async function ProductQuoteInquiryPage({ product, caseSlug, variant }: ProductQuoteInquiryPageProps) {
  if (!variant && !getProduct(product).features.netra) redirect(quotesHref(product, caseSlug));
  const [content, quotes] = await Promise.all([getGoldInquiryContent(product), getQuotesPageContent(product)]);
  return (
    <GoldInquiryView
      variant={variant}
      content={content}
      header={quotes.header}
      feed={quotes.feed}
      quotesHref={quotesHref(product, caseSlug)}
    />
  );
}
