import { mockGoldInquiryContent } from "@netra/mocks/goldInquiry";
import type { GoldInquiryContent } from "@netra/types/goldInquiry";

/** Returns mock copy for now; swap in a real backend call here later. */
export async function getGoldInquiryContent(): Promise<GoldInquiryContent> {
  return mockGoldInquiryContent;
}
