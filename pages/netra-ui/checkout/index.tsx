import type { GetStaticProps } from "next";
import dynamic from "next/dynamic";
import { FlowLoading } from "@netra/components/flow";
import { useNetraProduct } from "@netra/lib/live/useNetraProduct";
import { loadCheckoutPage, staticPage, type CheckoutPageProps } from "@netra/lib/api/pages";

/** /quotes/purchase-flow with the new UI (middleware.js rewrites here when the flag is on). */
export const getStaticProps: GetStaticProps<CheckoutPageProps> = () => staticPage(loadCheckoutPage);

// Each UI is its own chunk: a journey downloads only the one it shows.
const loading = () => <FlowLoading />;
const ClassicPurchaseFlow = dynamic(() => import("@/pages/quotes/purchase-flow"), { loading });
const CheckoutFlow = dynamic(() => import("@netra/components/flow/CheckoutFlow").then((m) => m.CheckoutFlow), { loading });

export default function NetraCheckoutPage(props: CheckoutPageProps) {
  const onNetra = useNetraProduct();
  if (onNetra === undefined) return <FlowLoading />;
  return onNetra ? <CheckoutFlow {...props} /> : <ClassicPurchaseFlow />; // classic: a product not on the new UI yet
}
