import type { GetStaticProps } from "next";
import dynamic from "next/dynamic";
import { FlowLoading } from "@netra/components/flow";
import { useNetraProduct } from "@netra/lib/live/useNetraProduct";
import { loadThankYouPage, staticPage, type ThankYouPageProps } from "@netra/lib/api/pages";

/** /thank-you with the new UI (middleware.js rewrites here when the flag is on). */
export const getStaticProps: GetStaticProps<ThankYouPageProps> = () => staticPage(loadThankYouPage);

// Separate chunks, so each journey only downloads the UI it shows.
const loading = () => <FlowLoading />;
const ClassicThankYou = dynamic(() => import("@/pages/thank-you"), { loading });
const ThankYouFlow = dynamic(() => import("@netra/components/flow/ThankYouFlow").then((m) => m.ThankYouFlow), { loading });

export default function NetraThankYouPage(props: ThankYouPageProps) {
  const onNetra = useNetraProduct();
  if (onNetra === undefined) return <FlowLoading />;
  return onNetra ? <ThankYouFlow {...props} /> : <ClassicThankYou />; // products not on the new UI yet
}
