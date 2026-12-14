import { mockRiskReportContent } from "@/mocks/riskReport";
import type { RiskReportContent } from "@/types/riskReport";

function simulateNetworkDelay(ms = 40): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Fetch the Customised Risk Report (Case A's View Risk Report).
 * The single seam to swap for a real backend later — callers never change.
 */
export async function getRiskReportContent(): Promise<RiskReportContent> {
  await simulateNetworkDelay();
  return mockRiskReportContent;
}
