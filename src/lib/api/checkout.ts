import { mockCheckoutContent } from "@/mocks/checkout";
import type { CheckoutContent } from "@/types/checkout";
import { wcCheckoutOverlay } from "@/mocks/wc/checkout";
import { fireCheckoutOverlay } from "@/mocks/fire/checkout";
import { contentFor } from "@/lib/overlay";
import type { ProductId } from "@/lib/products";

function simulateNetworkDelay(ms = 40): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Fetch all content for the checkout journey (Billing → Company → KYC → Review).
 * `product` picks the product (D&O by default; others are D&O plus an overlay).
 * The single seam to swap for a real backend later.
 */
export async function getCheckoutContent(product: ProductId = "do"): Promise<CheckoutContent> {
  await simulateNetworkDelay();
  return contentFor(product, mockCheckoutContent, { wc: wcCheckoutOverlay, fire: fireCheckoutOverlay });
}
