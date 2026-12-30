"use client";

import { useMemo } from "react";
import type { QuotesFeedContent, QuotesPageContent } from "@netra/types/quotesPage";
import { starterQuestions, type QuotesChatContext } from "@netra/lib/quotes-chat";
import { keyLinesOf, withKeyFeatures, NO_KEY_LINES } from "@netra/lib/live/key-features";
import { liveCompareView } from "@netra/lib/live/insurer-covers";
import type { LiveQuotes } from "@netra/lib/live/useLiveQuotes";
import { DNO_COPY } from "@netra/lib/dno/copy";
import { withFirstName } from "@netra/lib/format";
import { quotesContentFor } from "@netra/mocks/quotesProducts";
import { productUi } from "@netra/lib/live/product-ui";

/** What the Quotes page shows, built from its content and the live quote data. The view keeps only UI state. */
export function useQuotesPageModel(base: QuotesPageContent, live: LiveQuotes) {
  // The product's own words, where it has them (NetraBot's answers).
  const { content, feedName } = useMemo(() => quotesContentFor(base, live.productHref), [base, live.productHref]);
  const feedProduct = live.productName && feedName ? feedName : live.productName;
  const scoreValue = live.score ?? undefined;
  // The banner stays at 100% until the predicted score arrives.
  const scoreReady = live.score !== null;
  // Key features (coverages and exclusions) every quote is scored against: the API's
  // own where available, otherwise the most common ones across the quotes.
  const coverTabs = live.coverTabs;
  const exclusionTabs = useMemo(() => (coverTabs ?? []).filter((t) => t.tone === "excluded").map((t) => t.key), [coverTabs]);
  const keyFeatures = productUi(live.productHref).keyFeatures;
  const liveKeys = useMemo(
    () => (keyFeatures && live.quotes ? keyLinesOf(live.quotes, content.detailsPanel.score.listLength, exclusionTabs) : NO_KEY_LINES),
    [keyFeatures, live.quotes, content.detailsPanel.score.listLength, exclusionTabs],
  );
  const hasKeys = liveKeys.coverages.length + liveKeys.exclusions.length > 0;
  const quotes = useMemo(() => withKeyFeatures(live.quotes ?? [], liveKeys, exclusionTabs), [live.quotes, liveKeys, exclusionTabs]);
  const feed = useMemo<QuotesFeedContent>(
    () => ({
      ...content.feed,
      featuresDrawer: {
        ...content.feed.featuresDrawer,
        ...(coverTabs?.length ? { tabs: coverTabs, defaultTab: coverTabs[0].key } : {}),
        // The quote's own product, its last word ("Insurance") on the second line.
        ...(feedProduct ? { productName: feedProduct.replace(/\s+(\S+)$/, "\n$1") } : {}),
        // Never another product's mark.
        productIconSrc: live.productIconSrc ?? "",
      },
      compareView: liveCompareView(content.feed.compareView, coverTabs ?? [], live.quotes?.find((q) => q.sumInsuredLabel)?.sumInsuredLabel),
      titleIconSrc: live.productIconSrc ?? "",
      availableLabel: content.feed.availableLabel.replace("{product}", feedProduct),
      availableNoneLabel: content.feed.availableNoneLabel.replace("{product}", feedProduct),
      noResults: live.loadError && live.quotes?.length === 0
          ? { title: "", body: "", resetLabel: "" } // the load error and its retry show above the feed
          : content.feed.noResults,
      noQuotes: live.loadError ? { title: "", body: "" } : content.feed.noQuotes,
      notice: live.assisted ? { title: DNO_COPY.assistedTitle, body: DNO_COPY.assistedMessage } : undefined,
      breadcrumb: content.feed.breadcrumb.map((b) => ({
        ...b,
        label: b.label.replace("{product}", live.productName),
        href: b.href?.replace("{productHref}", live.productHref),
      })),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `live` is a new object each render: its read fields are listed
    [content.feed, live.quotes, live.productName, live.productIconSrc, feedProduct, live.productHref, coverTabs, !!live.loadError, live.assisted],
  );
  // D&O with a known journey: the banner says where the company report stands and offers it (Notify Me while it's being prepared).
  const { upgrade, upgraded } = content.detailsPanel;
  const banner = (live.reportState && upgraded.byReport?.[live.reportState]) || upgraded;
  const panel = {
    ...content.detailsPanel,
    rows: live.rows,
    upgrade: { ...upgrade, body: withFirstName(upgrade.body, live.customerName) },
    upgraded: {
      title: banner.title,
      body: withFirstName(banner.body, live.customerName),
      titleCtaLabel: live.onNotifyReport ? live.notifyLabel : live.onViewReport ? DNO_COPY.quotes.viewReport : undefined,
    },
  };
  const keyLines = hasKeys ? liveKeys : undefined;
  const chatContext = useMemo<QuotesChatContext>(
    () => ({
      quotes,
      // Fall back to "your business" when the company name is unknown.
      company: live.companyName || content.detailsPanel.companyFallback,
      sumInsured: quotes.find((q) => q.sumInsured)?.sumInsured || "",
      details: live.rows,
      phone: content.feed.needHelp.phone,
      keyLines,
      exclusionTabs,
    }),
    [quotes, content.feed.needHelp.phone, live.companyName, live.rows, keyLines, exclusionTabs, content.detailsPanel.companyFallback],
  );

  // Netra Bot's own suggested questions when it answers; otherwise questions the page can answer.
  const botQuestions = live.netraBot?.intro?.suggestedQuestions;
  const askSuggestions = useMemo(
    () => (botQuestions?.length ? botQuestions.slice(0, 3) : starterQuestions(content.chat, chatContext, 3)),
    [botQuestions, content.chat, chatContext],
  );
  const drawerSuggestions = useMemo(
    () => (botQuestions?.length ? botQuestions.slice(0, 5) : starterQuestions(content.chat, chatContext, 5)),
    [botQuestions, content.chat, chatContext],
  );
  return { content, scoreValue, scoreReady, quotes, feed, panel, keyLines, chatContext, askSuggestions, drawerSuggestions };
}

