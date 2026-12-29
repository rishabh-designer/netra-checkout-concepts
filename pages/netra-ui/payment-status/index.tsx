import type { GetStaticProps } from "next";
import dynamic from "next/dynamic";
import Head from "next/head";
import { FlowLoading } from "@netra/components/flow";
import { useLivePaymentStatus } from "@netra/lib/live/useLivePaymentStatus";
import { useNetraProduct } from "@netra/lib/live/useNetraProduct";
import { loadCheckoutPage, staticPage, type CheckoutPageProps } from "@netra/lib/api/pages";

/** /payment-status with the new UI (middleware.js rewrites here when the flag is on). */
export const getStaticProps: GetStaticProps<CheckoutPageProps> = () => staticPage(loadCheckoutPage);

const TITLE = "Payment Status | BimaKavach";

// Each screen is its own chunk: a payment downloads only the one it shows.
const loading = () => <FlowLoading />;
const PaymentSection = dynamic(() => import("@/component/v4/PaymentSection"), { loading });
const PaymentSuccessFlow = dynamic(() => import("@netra/components/flow/PaymentSuccessFlow").then((m) => m.PaymentSuccessFlow), { loading });

/**
 * Payment gateway return page. Confirms the payment the same way as the classic page
 * (usePaymentStatus). On the new UI, paid, pending and failed payments all show the new
 * screen (pending and failed with their own copy); products not on it keep the classic screen.
 */
export default function NetraPaymentStatusPage(props: CheckoutPageProps) {
  const { status, live, sectionProps } = useLivePaymentStatus();
  const onNetra = useNetraProduct();
  // Neutral until both are known: a failed payment shouldn't flash the new success skeleton first.
  if (onNetra === undefined || (onNetra && !status)) return <FlowLoading />;

  // A pending or failed payment with no quote to show (nothing chosen in this tab, no insurer on
  // record) would hold the new screen on its skeleton: the classic screen covers it.
  if (onNetra === false || (status !== "Success" && !live.quote)) {
    return (
      <>
        <Head>
          <title>{TITLE}</title>
          <meta name="robots" content="noindex" />
        </Head>
        <PaymentSection {...sectionProps} />
      </>
    );
  }

  return <PaymentSuccessFlow {...props} title={TITLE} live={live} />;
}
