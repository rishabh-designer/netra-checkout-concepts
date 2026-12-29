import { NetraShell } from "@netra/components/layout/NetraShell";
import { GoldInquiryView } from "@netra/components/features/gold-inquiry/GoldInquiryView";
import { useLiveThankYou } from "@netra/lib/live/useLiveThankYou";
import type { ThankYouPageProps } from "@netra/lib/api/pages";

/** /thank-you page in the new UI. */
export function ThankYouFlow({ shell, content, header, feed }: ThankYouPageProps) {
  const { live, quotesHref, modals } = useLiveThankYou();
  return (
    <NetraShell shell={shell} title="Thank You | BimaKavach">
      <GoldInquiryView content={content} header={header} feed={feed} quotesHref={quotesHref} live={live} />
      {modals}
    </NetraShell>
  );
}
