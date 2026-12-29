import { NetraShell } from "@netra/components/layout/NetraShell";
import { QuotesView } from "@netra/components/features/quotes/QuotesView";
import { useLiveQuotes } from "@netra/lib/live/useLiveQuotes";
import type { QuotesPageProps } from "@netra/lib/api/pages";

/** The site's own quotes (quote_uuid, o_flow, l1_flow), on the new UI. */
export function SiteQuotes({ shell, content }: QuotesPageProps) {
  const { live, modals } = useLiveQuotes({
    login: content.login,
    phoneVerify: content.phoneVerify,
    mailQuotes: content.mailQuotes,
    notifyReport: content.notifyReport,
    contactLabels: content.detailsPanel.contactLabels,
    editDrawer: content.detailsPanel.editDrawer,
  });
  return (
    <NetraShell shell={shell} title={live.productName ? `${live.productName} Quotes | BimaKavach` : "Quotes | BimaKavach"}>
      <QuotesView content={content} live={live} />
      {modals}
    </NetraShell>
  );
}
