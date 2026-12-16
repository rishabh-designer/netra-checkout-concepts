import { getQuotesPageContent } from "@/lib/api/quotesPage";
import { getProductPageContent } from "@/lib/api/productPage";
import type { ProductId } from "@/lib/products";
import { QuotesView } from "@/components/features/quotes/QuotesView";

export interface ProductQuotesPageProps {
  product: ProductId;
}

/**
 * ProductQuotesPage — a product's Live Quotes results page. Server Component:
 * fetches the page content (and the modal content, so Edit Details can open
 * the form in place), then hands off to the client <QuotesView>, which merges
 * the carried flow result (live entries + Yes/No answer) over the mock.
 * Usage: <ProductQuotesPage product="wc" />
 */
export async function ProductQuotesPage({ product }: ProductQuotesPageProps) {
  const [content, page] = await Promise.all([getQuotesPageContent(product), getProductPageContent(product)]);
  return <QuotesView content={content} quoteModal={page.quoteModal} />;
}
