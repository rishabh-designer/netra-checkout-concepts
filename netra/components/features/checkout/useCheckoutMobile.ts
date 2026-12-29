import { useAtMost } from "@netra/lib/media";

/** True when checkout (and its success page) uses the stacked mobile layout, at 1100px and below. */
export function useCheckoutMobile(): boolean {
  return useAtMost("stack");
}
