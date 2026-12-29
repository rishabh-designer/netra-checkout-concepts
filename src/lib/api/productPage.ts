import { engineeringProductPageOverlays, propertyProductPageOverlays } from "@/mocks/engineering/productPage";
import { mockProductPageContent } from "@/mocks/productPage";
import type { ProductPageContent } from "@/types/productPage";
import { wcProductPageOverlay } from "@/mocks/wc/productPage";
import { fireProductPageOverlay } from "@/mocks/fire/productPage";
import { eoProductPageOverlay } from "@/mocks/eo/productPage";
import { cglProductPageOverlay } from "@/mocks/cgl/productPage";
import { contentFor } from "@/lib/overlay";
import type { ProductId } from "@/lib/products";

function simulateNetworkDelay(ms = 40): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Fetch all content for a product page (D&O by default).
 * `product` picks the product (D&O by default; others are D&O plus an overlay).
 * The single seam to swap for a real backend later — callers never change.
 */
export async function getProductPageContent(product: ProductId = "do"): Promise<ProductPageContent> {
  await simulateNetworkDelay();
  return contentFor(product, mockProductPageContent, { wc: wcProductPageOverlay, fire: fireProductPageOverlay, eo: eoProductPageOverlay, cgl: cglProductPageOverlay, ...engineeringProductPageOverlays, ...propertyProductPageOverlays });
}
