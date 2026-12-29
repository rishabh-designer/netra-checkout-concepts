import { engineeringQuotesPageOverlays, propertyQuotesPageOverlays } from "@/mocks/engineering/quotesPage";
import { mockQuotesPageContent } from "@/mocks/quotesPage";
import type { QuotesPageContent } from "@/types/quotesPage";
import { wcQuotesPageOverlay } from "@/mocks/wc/quotesPage";
import { fireQuotesPageOverlay } from "@/mocks/fire/quotesPage";
import { eoQuotesPageOverlay } from "@/mocks/eo/quotesPage";
import { cglQuotesPageOverlay } from "@/mocks/cgl/quotesPage";
import { contentFor } from "@/lib/overlay";
import type { ProductId } from "@/lib/products";

function simulateNetworkDelay(ms = 40): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Fetch all content for the Quotes results page.
 * `product` picks the product (D&O by default; others are D&O plus an overlay).
 * The single seam to swap for a real backend later — callers never change.
 */
export async function getQuotesPageContent(product: ProductId = "do"): Promise<QuotesPageContent> {
  await simulateNetworkDelay();
  return contentFor(product, mockQuotesPageContent, { wc: wcQuotesPageOverlay, fire: fireQuotesPageOverlay, eo: eoQuotesPageOverlay, cgl: cglQuotesPageOverlay, ...engineeringQuotesPageOverlays, ...propertyQuotesPageOverlays });
}
