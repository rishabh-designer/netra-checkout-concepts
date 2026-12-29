import { useContext, useEffect, useState } from "react";
import type { GetStaticProps } from "next";
import { useRouter } from "next/router";
import StateContext from "@/StateContext";
import { NetraShell } from "@netra/components/layout/NetraShell";
import { FlowLoading } from "@netra/components/flow";
import { RiskReportView } from "@netra/components/features/risk-report/RiskReportView";
import { loadCheckoutPage, staticPage, type CheckoutPageProps } from "@netra/lib/api/pages";

/** /quotes/risk-report with the new UI (middleware.js rewrites here when the flag is on). */
export const getStaticProps: GetStaticProps<CheckoutPageProps> = () => staticPage(loadCheckoutPage);

/** Only back to a quotes page of this site (the link comes in the URL). */
function quotesHrefOf(back: unknown): string {
  return typeof back === "string" && /^\/quotes\/?(\?|$)/.test(back) ? back : "/quotes/";
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/* eslint-disable @typescript-eslint/no-explicit-any -- the site's context is untyped JS */
type Any = any;

/**
 * The D&O company report in its own tab (the quotes page's View Report opens it):
 * ?journey=<id>&back=<the quotes page's path>.
 */
export default function NetraRiskReportPage({ shell }: CheckoutPageProps) {
  const router = useRouter();
  const state = useContext(StateContext) as Any;
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(router.isReady), [router.isReady]);

  const journey = router.query.journey;
  const journeyId = typeof journey === "string" && UUID.test(journey) ? journey : null;

  return (
    <NetraShell shell={shell} title="Customised Risk Report | BimaKavach">
      {!ready ? (
        <FlowLoading />
      ) : journeyId ? (
        <RiskReportView
          journeyId={journeyId}
          quotesHref={quotesHrefOf(router.query.back)}
          company={state.currentClient?.companyName}
          name={state.currentClient?.name}
        />
      ) : (
        // No journey in the link: nothing to show, so back to the quotes.
        <RedirectToQuotes href={quotesHrefOf(router.query.back)} />
      )}
    </NetraShell>
  );
}

function RedirectToQuotes({ href }: { href: string }) {
  const router = useRouter();
  useEffect(() => {
    void router.replace(href);
  }, [router, href]);
  return <FlowLoading />;
}
