import { engineeringGoldInquiryOverlays, propertyGoldInquiryOverlays } from "@/mocks/engineering/goldInquiry";
import { mockGoldInquiryContent } from "@/mocks/goldInquiry";
import type { GoldInquiryContent } from "@/types/goldInquiry";
import { wcGoldInquiryOverlay } from "@/mocks/wc/goldInquiry";
import { fireGoldInquiryOverlay } from "@/mocks/fire/goldInquiry";
import { eoGoldInquiryOverlay } from "@/mocks/eo/goldInquiry";
import { cglGoldInquiryOverlay } from "@/mocks/cgl/goldInquiry";
import { contentFor } from "@/lib/overlay";
import type { ProductId } from "@/lib/products";

function simulateNetworkDelay(ms = 40): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Fetch the copy for the Gold Inquiry page (after "Unlock Price").
 * `product` picks the product (D&O by default; others are D&O plus an overlay).
 * The single seam to swap for a real backend later — callers never change.
 */
export async function getGoldInquiryContent(product: ProductId = "do"): Promise<GoldInquiryContent> {
  await simulateNetworkDelay();
  return contentFor(product, mockGoldInquiryContent, { wc: wcGoldInquiryOverlay, fire: fireGoldInquiryOverlay, eo: eoGoldInquiryOverlay, cgl: cglGoldInquiryOverlay, ...engineeringGoldInquiryOverlays, ...propertyGoldInquiryOverlays });
}
