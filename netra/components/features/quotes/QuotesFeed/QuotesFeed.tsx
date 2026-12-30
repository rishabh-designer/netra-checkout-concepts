"use client";

import { useCallback, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useIsomorphicLayoutEffect } from "@netra/lib/hooks/useIsomorphicLayoutEffect";
import { premiumOf } from "@netra/lib/format";
import { quoteMatch } from "@netra/lib/risk-fit";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { IkkatDivider } from "@netra/components/ui/IkkatDivider";
import { BreadcrumbTrail } from "@netra/components/ui/BreadcrumbTrail";
import type { QuoteCardData, QuoteFilter, QuoteSort, QuotesFeedContent } from "@netra/types/quotesPage";
import { FeedControls } from "../FeedControls";
import { FeaturesModal, type QuoteTone } from "../FeaturesModal";
import { QuoteCard } from "../QuoteCard";
import { NeedHelpCard } from "../HelpDesk";
import { CompareSheet } from "../CompareSheet";
import { CompareView } from "../CompareView";
import styles from "./QuotesFeed.module.css";
import { EASE_OUT } from "@netra/lib/motion";

export interface QuotesFeedProps {
  content: QuotesFeedContent;
  quotes: QuoteCardData[];
  /** Rendered under the title (the Ask Netra box). */
  assist?: ReactNode;
  /** No Ask Netra box (a product without the chat): the breadcrumb stacks over the title and Need Help sits up top. */
  bare?: boolean;
  onChoose: (quote: QuoteCardData) => void;
  /** Id of the quote whose button is being handled. */
  busyId?: string | null;
}

/* Column count comes from the feed's width (up to 3).
   QuotesSkeleton mirrors these breakpoints in CSS (648 / 984px); keep them in sync. */
const MIN_COMPACT = 312;
const GRID_GAP = 24;
const MAX_COLS = 3;

const columnsFor = (width: number) =>
  Math.max(1, Math.min(MAX_COLS, Math.floor((width + GRID_GAP) / (MIN_COMPACT + GRID_GAP))));


const priceOf = (q: QuoteCardData) => premiumOf(q) ?? Infinity;
/** Coverage Match score; unscored quotes are NaN and sort last. */
const matchOf = (q: QuoteCardData) => quoteMatch(q) ?? NaN;

/** Filter and sort the quotes. In price sorts, price-on-request quotes always go last. */
function arrange(list: QuoteCardData[], filter: QuoteFilter[], sort: QuoteSort, immediateOnly: boolean) {
  const kept = list.filter(
    (q) =>
      (!immediateOnly || q.immediate) &&
      (filter.length === 0 || filter.includes(q.insurer)),
  );
  const bySort = (a: QuoteCardData, b: QuoteCardData) => {
    if (sort === "recommended") return 0; // Array.prototype.sort is stable: the given order stands
    if (sort === "matchHigh" || sort === "matchLow") {
      const ma = matchOf(a);
      const mb = matchOf(b);
      if (Number.isNaN(ma) || Number.isNaN(mb)) return Number.isNaN(ma) === Number.isNaN(mb) ? 0 : Number.isNaN(ma) ? 1 : -1;
      return sort === "matchHigh" ? mb - ma : ma - mb;
    }
    const pa = priceOf(a);
    const pb = priceOf(b);
    if (pa === Infinity || pb === Infinity) return pa === pb ? 0 : pa === Infinity ? 1 : -1;
    return sort === "priceLow" ? pa - pb : pb - pa;
  };
  return [...kept].sort(bySort);
}

/** Middle column of the Quotes page: heading, filter/sort controls and the quote grid. */
export function QuotesFeed({ content, quotes, assist, bare = false, onChoose, busyId }: QuotesFeedProps) {
  const feedRef = useRef<HTMLDivElement>(null);
  const [cols, setCols] = useState(1);
  useIsomorphicLayoutEffect(() => {
    const el = feedRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setCols(columnsFor(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const reduced = useReducedMotion();
  // True once the business's risk is scored (quotes carry a fit).
  const scored = quotes.some((q) => !!q.riskFit);
  const labels = {
    sumInsured: content.sumInsuredLabel,
    getQuote: content.getQuoteLabel,
    compare: content.compareLabel,
    comparisonUnavailable: content.comparisonUnavailableLabel,
    immediatePurchase: content.immediatePurchaseLabel,
    territory: content.territoryLabels,
    tips: content.cardTips,
    // Once scored, quotes without key features (missing details) still use the key-features wording.
    topCoverages: (scored && content.keyFeaturesLabel) || content.topCoveragesLabel,
    viewCoverages: (scored && content.viewKeyFeaturesLabel) || content.viewCoveragesLabel,
    viewFeature: content.viewFeatureLabel,
    coverageCount: content.coverageCountLabel,
    riskFit: content.riskFitLabel,
    riskFitChip: content.riskFitChipLabel,
    coverageMatch: content.coverageMatchLabel,
  };
  const toneOf = (q: QuoteCardData): QuoteTone => (q.immediate ? "immediate" : q.price ? "priced" : "quote");

  // Keep the last opened quote so the modal stays filled while it fades out.
  const [featuresQuote, setFeaturesQuote] = useState<QuoteCardData | null>(null);
  const [featuresOpen, setFeaturesOpen] = useState(false);
  const closeFeatures = useCallback(() => setFeaturesOpen(false), []);

  // Ignore clicks while another quote is being handled.
  const checkoutFor = (q: QuoteCardData) => () => {
    if (!busyId) onChoose(q);
  };
  const [picked, setPicked] = useState<string[]>([]);
  const compareMax = content.compareSheet.max;
  const toggleCompare = (key: string) =>
    setPicked((p) => (p.includes(key) ? p.filter((x) => x !== key) : p.length < compareMax ? [...p, key] : p));
  const compareProps = (q: QuoteCardData) => ({
    compared: picked.includes(q.id),
    onToggleCompare: () => toggleCompare(q.id),
    compareFull: picked.length >= compareMax,
  });
  const [countBefore, countAfter = ""] = content.availableLabel.split("{count}");
  const pickedQuotes = picked.map((key) => quotes.find((q) => q.id === key)).filter((q): q is QuoteCardData => !!q);
  // Removing the last compared quote closes the compare view.
  const [comparing, setComparing] = useState(false);
  const closeCompare = useCallback(() => setComparing(false), [setComparing]);
  const removeCompare = (q: QuoteCardData) => {
    const next = picked.filter((x) => x !== q.id);
    setPicked(next);
    if (next.length === 0) setComparing(false);
  };
  // Selected insurers; empty means show all.
  const [filter, setFilter] = useState<QuoteFilter[]>([]);
  // Coverage Match sorts only apply once quotes are scored.
  const sortOptions = scored ? content.sortOptions : content.sortOptions.filter((o) => o.id !== "matchHigh" && o.id !== "matchLow");
  const [sort, setSort] = useState<QuoteSort>(() => sortOptions[0].id);
  const [immediateOnly, setImmediateOnly] = useState(false);
  const filterOptions = [...new Set(quotes.map((q) => q.insurer))];
  const shown = arrange(quotes, filter, sort, immediateOnly);
  const shownCount = shown.length;
  // No quotes at all (not just filtered out): hide the controls.
  const none = quotes.length === 0;
  const pagerList = shown;
  const pagerIndex = featuresQuote ? pagerList.findIndex((q) => q.id === featuresQuote.id) : -1;
  const pager =
    pagerIndex >= 0
      ? {
          index: pagerIndex,
          total: pagerList.length,
          onPrev: () => setFeaturesQuote(pagerList[(pagerIndex - 1 + pagerList.length) % pagerList.length]),
          onNext: () => setFeaturesQuote(pagerList[(pagerIndex + 1) % pagerList.length]),
        }
      : undefined;
  const resetFilters = () => {
    setFilter([]);
    setImmediateOnly(false);
  };
  const reveal = (i: number) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 6 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.4, ease: EASE_OUT, delay: i * 0.06 },
        };

  return (
    <div ref={feedRef} className={styles.feed} data-comparing={picked.length > 0 || undefined} style={{ "--cols": cols } as CSSProperties}>
      <div className={styles.top}>
        <div className={styles.topRow}>
          <div className={styles.heading} data-bare={bare || undefined}>
            {bare && (
              <div className={styles.crumbs}>
                <BreadcrumbTrail items={content.breadcrumb} variant="slash" />
              </div>
            )}
            <h1 className={styles.title}>
              {content.titleIconSrc && <img src={content.titleIconSrc} alt="" aria-hidden className={styles.titleIcon} />}
              {none ? (
                <span>{content.availableNoneLabel}</span>
              ) : (
              <span>
                {countBefore}
                <span className={styles.count}>
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={shownCount}
                      className={styles.countDigit}
                      initial={reduced ? { opacity: 0 } : { y: "100%", opacity: 0, filter: "blur(4px)" }}
                      animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
                      exit={reduced ? { opacity: 0 } : { y: "-100%", opacity: 0, filter: "blur(4px)" }}
                      transition={{ duration: 0.5, ease: EASE_OUT }}
                    >
                      {shownCount}
                    </motion.span>
                  </AnimatePresence>
                </span>
                {countAfter}
              </span>
              )}
            </h1>
            {assist}
          </div>
          <div className={styles.aside} data-bare={bare || undefined}>
            {!bare && (
              <div className={styles.crumbs}>
                <BreadcrumbTrail items={content.breadcrumb} variant="slash" />
              </div>
            )}
            <NeedHelpCard content={content.needHelp} />
          </div>
        </div>
        <IkkatDivider unit={23.8} height={4} className={styles.rule} />
      </div>

      <div className={styles.results}>
        {!none && (
        <FeedControls
          filterFieldLabel={content.filterFieldLabel}
          sortFieldLabel={content.sortFieldLabel}
          filterLabel={content.filterLabel}
          filterOptions={filterOptions}
          filter={filter}
          onFilterChange={setFilter}
          filterAllLabel={content.filterAllLabel}
          filterCountLabel={content.filterCountLabel}
          filterResetLabel={content.filterResetLabel}
          filterApplyLabel={content.filterApplyLabel}
          sortLabel={content.sortLabel}
          sortOptions={sortOptions}
          sort={sort}
          onSortChange={setSort}
          switchLabel={content.switchLabel}
          sheetLabel={content.sortFilterLabel}
          sheetTitle={content.sortFilterTitle}
          sheetCloseLabel={content.sortFilterCloseLabel}
          immediateOnly={immediateOnly}
          onImmediateOnlyChange={setImmediateOnly}
        />
        )}

          <div className={styles.stack}>
            {content.notice && (
              <div className={styles.empty} role="status">
                <p className={styles.emptyTitle}>{content.notice.title}</p>
                <p className={styles.emptyBody}>{content.notice.body}</p>
              </div>
            )}
            <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((quote, i) => {
              const card = (
                <QuoteCard
                  {...compareProps(quote)}
                  quote={quote}
                  labels={labels}
                  onViewFeatures={() => {
                    setFeaturesQuote(quote);
                    setFeaturesOpen(true);
                  }}
                  onSelect={checkoutFor(quote)}
                  busy={!!busyId && busyId === quote.id}
                />
              );
              // Keyed by insurer so re-sorting animates cards to their new positions.
              return (
                <motion.div
                  key={quote.id}
                  layout="position"
                  className={styles.cell}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.98, transition: { duration: 0.2 } }}
                  {...reveal(i)}
                >
                  {card}
                </motion.div>
              );
            })}
            </AnimatePresence>
            {none && content.noQuotes.title && (
              <div className={styles.empty}>
                <p className={styles.emptyTitle}>{content.noQuotes.title}</p>
                <p className={styles.emptyBody}>{content.noQuotes.body}</p>
              </div>
            )}
            {!none && shown.length === 0 && (
              <div className={styles.empty}>
                <p className={styles.emptyTitle}>{content.noResults.title}</p>
                <p className={styles.emptyBody}>{content.noResults.body}</p>
                {content.noResults.resetLabel && (
                  <button type="button" className={styles.emptyReset} onClick={resetFilters}>
                    {content.noResults.resetLabel}
                  </button>
                )}
              </div>
            )}
          </div>
      </div>

      <CompareSheet
        content={content.compareSheet}
        picked={comparing ? [] : pickedQuotes}
        onRemove={removeCompare}
        onCompare={() => setComparing(true)}
      />

      <CompareView
        open={comparing}
        content={content.compareView}
        quotes={pickedQuotes}
        columns={compareMax}
        labels={labels}
        onClose={closeCompare}
        onRemove={removeCompare}
        onSelect={checkoutFor}
      />

      <FeaturesModal
        open={featuresOpen}
        onClose={closeFeatures}
        content={content.featuresDrawer}
        quote={featuresQuote}
        tone={featuresQuote ? toneOf(featuresQuote) : "quote"}
        labels={labels}
        onSelect={featuresQuote ? checkoutFor(featuresQuote) : undefined}
        pager={pager}
      />

    </div>
  );
}
