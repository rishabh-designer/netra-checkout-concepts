import { mockRiskReportContent } from "@/mocks/riskReport";
import type { RiskReportContent } from "@/types/riskReport";
import { wcRiskReportOverlay } from "@/mocks/wc/riskReport";
import { eoRiskReportOverlay } from "@/mocks/eo/riskReport";
import { cglRiskReportOverlay } from "@/mocks/cgl/riskReport";
import { contentFor } from "@/lib/overlay";
import type { ProductId } from "@/lib/products";

function simulateNetworkDelay(ms = 40): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Fetch the Customised Risk Report (Case A's View Risk Report).
 * `product` picks the product (D&O by default; others are D&O plus an overlay).
 * The single seam to swap for a real backend later — callers never change.
 */
export async function getRiskReportContent(product: ProductId = "do"): Promise<RiskReportContent> {
  await simulateNetworkDelay();
  return contentFor(product, mockRiskReportContent, { wc: wcRiskReportOverlay, eo: eoRiskReportOverlay, cgl: cglRiskReportOverlay });
}
