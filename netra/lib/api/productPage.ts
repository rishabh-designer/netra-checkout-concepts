import { mockProductPageContent } from "@netra/mocks/productPage";
import type { ProductPageContent } from "@netra/types/productPage";

/** Fetches all content for the D&O product page. Swap this for a real backend later; callers stay the same. */
export async function getProductPageContent(): Promise<ProductPageContent> {
  return mockProductPageContent;
}
