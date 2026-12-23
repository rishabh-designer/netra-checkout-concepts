import { mockFieldTips } from "@/mocks/fieldTips";
import type { FieldTips } from "@/types/fieldTips";
import { wcFieldTipsOverlay } from "@/mocks/wc/fieldTips";
import { fireFieldTipsOverlay } from "@/mocks/fire/fieldTips";
import { contentFor } from "@/lib/overlay";
import type { ProductId } from "@/lib/products";

/** Info tooltips for form fields. The seam to swap for a backend later. */
export async function getFieldTips(product: ProductId = "do"): Promise<FieldTips> {
  return contentFor(product, mockFieldTips, { wc: wcFieldTipsOverlay, fire: fireFieldTipsOverlay });
}
