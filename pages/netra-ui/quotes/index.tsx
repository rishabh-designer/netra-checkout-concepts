import type { GetStaticProps } from "next";
import dynamic from "next/dynamic";
import { FlowLoading } from "@netra/components/flow";
import { useNetraProduct } from "@netra/lib/live/useNetraProduct";
import { loadQuotesPage, staticPage, type QuotesPageProps } from "@netra/lib/api/pages";

/** /quotes with the new UI (middleware.js rewrites here when the flag is on). */
export const getStaticProps: GetStaticProps<QuotesPageProps> = () => staticPage(loadQuotesPage);

// Each UI is its own chunk, so a journey only downloads the one it shows.
const loading = () => <FlowLoading />;
// The classic /quotes page (all its props are optional).
const ClassicQuotesPage = dynamic(() => import("@/pages/quotes") as unknown as Promise<{ default: () => JSX.Element }>, { loading });
const SiteQuotes = dynamic(() => import("@netra/components/flow/QuotesFlow").then((m) => m.SiteQuotes), { loading });

export default function NetraQuotesPage(props: QuotesPageProps) {
  const onNetra = useNetraProduct();
  if (onNetra === undefined) return <FlowLoading />;
  // Products not on the new UI get the classic page. So does a quote whose product isn't
  // known yet: the classic page loads it, and a D&O quote then switches over.
  return onNetra ? <SiteQuotes {...props} /> : <ClassicQuotesPage />;
}
