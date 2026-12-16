import { getCheckoutContent } from "@/lib/api/checkout";
import { getQuotesPageContent } from "@/lib/api/quotesPage";
import { quotesHref, type ProductId } from "@/lib/products";
import { SuccessView } from "@/components/features/checkout/SuccessView";

export interface ProductCheckoutSuccessPageProps {
  product: ProductId;
  caseSlug: string;
}

/**
 * ProductCheckoutSuccessPage — Checkout (Success): the end of the journey,
 * after Pay on Review. Server Component: fetches the checkout copy and a
 * fallback quote (for direct opens), then hands off to the client
 * <SuccessView>, which reads the paid quote, the order and the flow values.
 * Usage: <ProductCheckoutSuccessPage product="wc" caseSlug="case-c" />
 */
export async function ProductCheckoutSuccessPage({ product, caseSlug }: ProductCheckoutSuccessPageProps) {
  const [content, quotes] = await Promise.all([getCheckoutContent(product), getQuotesPageContent(product)]);
  const fallbackQuote = quotes.feed.quotes.find((q) => q.price) ?? quotes.feed.quotes[0];
  return <SuccessView content={content} quotesHref={quotesHref(product, caseSlug)} fallbackQuote={fallbackQuote} />;
}
