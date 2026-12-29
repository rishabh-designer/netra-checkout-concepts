import { mockCheckoutContent } from "@netra/mocks/checkout";
import type { CheckoutContent } from "@netra/types/checkout";

/** Content for the checkout journey. Mock data for now; swap here for a real backend. */
export async function getCheckoutContent(): Promise<CheckoutContent> {
  return mockCheckoutContent;
}
