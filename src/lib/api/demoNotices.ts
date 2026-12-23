import { mockDemoNotices } from "@/mocks/demoNotices";
import type { DemoNoticeContent } from "@/types/demoNotice";
import { wcDemoNoticesOverlay } from "@/mocks/wc/demoNotices";
import { fireDemoNoticesOverlay } from "@/mocks/fire/demoNotices";
import { contentFor } from "@/lib/overlay";
import type { ProductId } from "@/lib/products";

/** Copy for the not-yet-built clicks. The seam to swap for a backend later. */
export async function getDemoNotices(product: ProductId = "do"): Promise<DemoNoticeContent> {
  return contentFor(product, mockDemoNotices, { wc: wcDemoNoticesOverlay, fire: fireDemoNoticesOverlay });
}
