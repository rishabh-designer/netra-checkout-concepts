import { NetraShell } from "@netra/components/layout/NetraShell";
import { SuccessView, type LiveSuccess } from "@netra/components/features/checkout/SuccessView";
import type { CheckoutPageProps } from "@netra/lib/api/pages";

/** A confirmed payment on the new UI: the success screen on the real order. */
export function PaymentSuccessFlow({ shell, content, title, live }: CheckoutPageProps & { title: string; live: LiveSuccess }) {
  return (
    <NetraShell shell={shell} title={title}>
      <SuccessView content={content} quotesHref="/" live={live} />
    </NetraShell>
  );
}
