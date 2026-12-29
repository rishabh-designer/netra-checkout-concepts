import { mockFieldTips } from "@netra/mocks/fieldTips";
import type { FieldTips } from "@netra/types/fieldTips";

/** Info tooltips for form fields. Mock data for now; swap for a backend call later. */
export async function getFieldTips(): Promise<FieldTips> {
  return mockFieldTips;
}
