import type { QuotesPreview } from "@netra/types/quotesPage";
import { isAtMost } from "@netra/lib/media";
import { ArrowRight } from "@netra/components/icons/ArrowRight";
import { QuotesHeader } from "../QuotesHeader";
import { QuotesSkeleton } from "../QuotesSkeleton";
import viewStyles from "../QuotesView/QuotesView.module.css";

export interface QuotesBackdropProps {
  preview: QuotesPreview;
  /** Your Details' tab strip (off: Profile alone, a product without Netra). */
  tabs?: boolean;
  /** The Ask Netra box under the title (off: a product without the chat). */
  assist?: boolean;
}

/** Drawn only: the modal covers the backdrop. */
const noAction = () => undefined;

/**
 * Quotes page skeleton shown behind the quote modal, matching the real page's
 * layout so the switch to the real page is seamless.
 */
export function QuotesBackdrop({ preview, tabs = true, assist = true }: QuotesBackdropProps) {
  // Only rendered on the client (while the modal is open), so matchMedia is safe.
  const collapsed = isAtMost("stack");
  return (
    <div className={viewStyles.page}>
      <QuotesHeader content={preview.header} label={preview.header.compareCtaLabel} icon={<ArrowRight size={12} />} iconAfter onCta={noAction} />
      <main className={viewStyles.body}>
        <QuotesSkeleton cardCount={preview.cardCount} rowCount={preview.rowCount} collapsed={collapsed} scored={tabs} tabs={tabs} assist={assist} />
      </main>
    </div>
  );
}
