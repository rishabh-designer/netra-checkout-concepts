import { NetraShell } from "@netra/components/layout/NetraShell";
import { LiveCheckoutView } from "@netra/components/features/checkout/LiveCheckoutView";
import type { CheckoutPageProps } from "@netra/lib/api/pages";

/** /quotes/purchase-flow on the new UI. */
export function CheckoutFlow({ shell, content }: CheckoutPageProps) {
  return (
    <NetraShell shell={shell} title="Purchase Flow | BimaKavach">
      <LiveCheckoutView content={content} />
    </NetraShell>
  );
}
