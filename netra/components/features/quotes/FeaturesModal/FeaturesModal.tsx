"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { FeatureItem, FeatureTab, FeaturesDrawerContent, QuoteCardData } from "@netra/types/quotesPage";
import { MoveRightIcon, type MoveRightIconHandle } from "@netra/components/icons/MoveRightIcon";
import { CloseButton, IconButton } from "@netra/components/ui/IconButton";
import { SideDrawer } from "@netra/components/ui/SideDrawer";
import { SquareCheckbox } from "@netra/components/ui/SquareCheckbox";
import { coverageChipLabel, type QuoteCardLabels } from "../QuoteCard";
import { Cross, Tick } from "../RiskScore";
import { Skeleton } from "@netra/components/ui/Skeleton";
import { ShoppingBagIcon } from "@netra/components/icons/ShoppingBagIcon";
import styles from "./FeaturesModal.module.css";
import { Chevron } from "@netra/components/icons/Chevron";
import { Button } from "@netra/components/ui/Button";
import { EASE_OUT } from "@netra/lib/motion";
import { useAtMost } from "@netra/lib/media";

/** How a quote is sold: bought online, priced, or request a quote. */
export type QuoteTone = "immediate" | "priced" | "quote";

/** How long the skeleton shows when the list changes, in ms. */
const SKELETON_MS = 300;
/** The skeleton's rows: title bar width and body lines. */
const SKELETON_ROWS = [
  { title: "46%", lines: ["94%", "62%"] },
  { title: "58%", lines: ["88%"] },
  { title: "40%", lines: ["92%", "48%"] },
  { title: "52%", lines: ["84%"] },
];

export interface FeaturesModalProps {
  open: boolean;
  onClose: () => void;
  content: FeaturesDrawerContent;
  /** The card the modal was opened from. Kept while closing so the exit animation isn't blank. */
  quote: QuoteCardData | null;
  tone: QuoteTone;
  labels: QuoteCardLabels;
  /** Footer price button: same action as the card's (starts checkout). */
  onSelect?: () => void;
  /** Where this quote sits among those shown, to page through them. */
  pager?: { index: number; total: number; onPrev: () => void; onNext: () => void };
}

/** Tabs filled from the quote's own policy; the rest are standard. */
const POLICY_TABS = ["overview", "coverages", "exclusions"] as const;
type PolicyTab = (typeof POLICY_TABS)[number];
const isPolicyTab = (key: string): key is PolicyTab => (POLICY_TABS as readonly string[]).includes(key);

/** Normalises titles for loose matching (case and spacing can differ). */
const sameTitle = (title: string) => title.trim().replace(/\s+/g, " ").toLowerCase();

function Marker({ tone }: { tone: FeatureTab["tone"] }) {
  if (tone === "covered") return <Tick size={14} className={styles.marker} />;
  if (tone === "excluded") return <Cross size={14} className={styles.marker} />;
  return <span className={styles.dot} aria-hidden />;
}

/** Policy details popup for a quote (a bottom sheet on mobile): summary card on the left, tabbed details on the right. */
export function FeaturesModal({ open, onClose, content, quote, tone, labels, onSelect, pager }: FeaturesModalProps) {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(content.defaultTab);
  const arrowRef = useRef<MoveRightIconHandle>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const baseId = useId();
  const tipFor = (i: number) => content.pagerTip.replace("{n}", String(i + 1)).replace("{total}", String(pager?.total ?? 0));

  // Each opening resets to the default tab and replays the skeleton (set during render, as the panel opens).
  const [wasOpen, setWasOpen] = useState(open);
  const [session, setSession] = useState(0);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setActive(content.defaultTab);
      setSession((n) => n + 1);
    }
  }
  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => closeRef.current?.focus(), 60);
    return () => window.clearTimeout(id);
  }, [open]);

  // A quote with no features data hides its Coverages and Exclusions tabs (they have nothing to list).
  const noFeatures = !!quote?.noFeatures;
  const visibleTabs = noFeatures ? content.tabs.filter((t) => t.tone !== "covered" && t.tone !== "excluded") : content.tabs;
  const tab = visibleTabs.find((t) => t.key === active) ?? visibleTabs[0] ?? content.tabs[0];
  // Show a short skeleton whenever the list changes (open, tab switch, paging).
  const view = `${session}|${tab.key}|${quote ? quote.id : ""}`;
  const [shownView, setShownView] = useState<string | null>(null);
  useEffect(() => {
    if (!open || reduced) return;
    const id = window.setTimeout(() => setShownView(view), SKELETON_MS);
    return () => window.clearTimeout(id);
  }, [open, reduced, view]);
  const loading = !reduced && shownView !== view;
  // Overview, coverages and exclusions come from the quote's own policy. Its top coverages get the
  // Top Feature (or Personalized on Gold) pill; once the risk is scored, the pills mark key lines instead.
  const fit = quote?.riskFit;
  const keyMet = new Set(fit?.lines.filter((l) => l.met).map((l) => sameTitle(l.title)) ?? []);
  const top = new Set(quote?.coverages ?? quote?.policy?.top ?? []);
  const own = quote?.policy?.tabs
    ? (quote.policy.tabs[tab.key] ?? [])
    : quote?.policy && isPolicyTab(tab.key)
      ? quote.policy[tab.key]
      : tab.key === "territory" && quote?.territory
        ? content.territoryItems[quote.territory]
        : null;
  const items: (FeatureItem & { top?: boolean })[] = (own ?? tab.items).map((it) =>
    fit
      ? tab.tone === "covered" || tab.tone === "excluded"
        ? { ...it, top: keyMet.has(sameTitle(it.title)) }
        : it
      : tab.key === "coverages"
        ? { ...it, top: top.has(it.title) }
        : it,
  );
  const pill = fit
    ? tab.tone === "excluded"
      ? { label: content.keyExclusionLabel, tip: content.keyExclusionTip }
      : { label: content.keyCoverageLabel, tip: content.keyCoverageTip }
    : { label: content.topFeatureLabel, tip: content.topFeatureTip };
  const summary = quote?.coverages ?? quote?.policy?.top ?? [];

  // Arrow keys move between tabs (WAI-ARIA tabs pattern).
  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = visibleTabs.findIndex((t) => t.key === tab.key);
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (i + step + visibleTabs.length) % visibleTabs.length;
    setActive(visibleTabs[next].key);
    tabRefs.current[next]?.focus();
  };

  const filled = !!quote?.price;
  const [nameTop, nameBottom] = content.productName.split("\n");

  // Prev/next quote chevrons: in the summary card on web, beside × on mobile.
  const pagerEl = pager && pager.total > 1 ? (
    <div className={styles.pager}>
      <IconButton label={content.prevQuoteLabel} className={styles.pagerBtn} onClick={pager.onPrev} data-tooltip={tipFor((pager.index - 1 + pager.total) % pager.total)}>
        <Chevron dir="left" />
      </IconButton>
      <IconButton label={content.nextQuoteLabel} className={styles.pagerBtn} onClick={pager.onNext} data-tooltip={tipFor((pager.index + 1) % pager.total)}>
        <Chevron dir="right" />
      </IconButton>
    </div>
  ) : null;

  // Mobile: bottom sheet instead of a centred popup.
  const mobile = useAtMost("sheet");

  return (
    <SideDrawer
      open={open && !!quote}
      onClose={onClose}
      title={content.title}
      closeLabel={content.closeLabel}
      placement={mobile ? "bottom" : "center"}
      bare
      width={1200}
      className={styles.shell}
    >
      {quote && (
        <div className={styles.modal} data-tone={tone}>
          <div className={styles.topBar}>
            {pagerEl && <div className={styles.pagerTop}>{pagerEl}</div>}
            <CloseButton ref={closeRef} label={content.closeLabel} className={styles.close} onClick={onClose} />
          </div>

          <aside className={styles.summary}>
            <div className={styles.summaryTop}>
              <div className={styles.identity}>
                <div className={styles.tagRow}>
                  {pagerEl && <div className={styles.pagerInCard}>{pagerEl}</div>}
                  {tone === "immediate" ? (
                    <span className={styles.tag} data-tooltip={labels.tips?.immediate}>
                      <ShoppingBagIcon size={10} color="var(--color-success)" />
                      {labels.immediatePurchase}
                    </span>
                  ) : null}
                </div>
                {quote.logoSrc && (
                  <img src={quote.logoSrc} alt="" aria-hidden className={styles.logo} />
                )}
                <p className={styles.insurer}>{quote.insurer}</p>
              </div>

              <div className={styles.coverages} data-empty={noFeatures || undefined}>
                <p className={styles.coveragesTitle}>{coverageChipLabel(quote, labels)}</p>
                {noFeatures ? (
                  <p className={styles.noFeatures}>{content.noFeaturesLabel}</p>
                ) : fit ? (
                  // Scored: show every key line, greyed where not met.
                  <ul className={styles.coverageList} data-fit>
                    {fit.lines.map((l) => (
                      <li key={l.title} className={styles.coverage} data-met={l.met || undefined}>
                        {l.kind === "coverage" ? <Tick muted={!l.met} /> : <Cross muted={!l.met} />}
                        {l.title}
                      </li>
                    ))}
                  </ul>
                ) : !!summary.length && (
                  <ul className={styles.coverageList}>
                    {summary.map((c) => (
                      <li key={c} className={styles.coverage}>
                        <SquareCheckbox tone="info" state="checked" size={12} />
                        {c}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className={styles.product}>
              <hr className={styles.productRule} />
              {content.productIconSrc && <img src={content.productIconSrc} alt="" aria-hidden className={styles.productIcon} />}
              <p className={styles.productName}>
                {nameTop}
                {nameBottom && <br />}
                {nameBottom}
              </p>
            </div>
          </aside>

          <div className={styles.panel}>
            {visibleTabs.length > 0 && (
            <div className={styles.tabs} role="tablist" aria-label={content.title} onKeyDown={onTabKey}>
              {visibleTabs.map((t, i) => (
                <button
                  key={t.key}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`${baseId}-tab-${t.key}`}
                  aria-selected={t.key === tab.key}
                  aria-controls={`${baseId}-panel`}
                  tabIndex={t.key === tab.key ? 0 : -1}
                  className={styles.tab}
                  onClick={() => setActive(t.key)}
                >
                  {t.label}
                </button>
              ))}
            </div>
            )}

            <div
              id={`${baseId}-panel`}
              role="tabpanel"
              aria-labelledby={`${baseId}-tab-${tab.key}`}
              className={styles.content}
              tabIndex={0}
            >
              {loading ? (
                <ul className={styles.list} aria-busy>
                  {SKELETON_ROWS.map((row, k) => (
                    <li key={k} className={styles.item}>
                      <span className={styles.skeletonTitle}>
                        <Skeleton variant="circular" width={14} height={14} delay={k * 40} />
                        <Skeleton width={row.title} height={14} delay={k * 40} />
                      </span>
                      {row.lines.map((w, j) => (
                        <Skeleton key={j} width={w} height={10} delay={k * 40 + 20 * (j + 1)} />
                      ))}
                    </li>
                  ))}
                </ul>
              ) : quote.detailsUnavailable || (quote.policy?.tabs && !items.length) ? (
                // Details not available (also used for tabs the insurer's data leaves empty).
                <motion.div
                  key={view}
                  className={styles.unavailable}
                  initial={reduced ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.2, ease: EASE_OUT }}
                >
                  <img src={content.unavailable.iconSrc} alt="" aria-hidden width={32} height={32} />
                  <p className={styles.unavailableNote}>{noFeatures ? content.noFeaturesLabel : content.unavailable.note}</p>
                </motion.div>
              ) : (
                <motion.ul
                  key={view}
                  className={styles.list}
                  initial={reduced ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, ease: EASE_OUT }}
                >
                  {items.map((item) => (
                    <li key={item.title} className={styles.item}>
                      <p className={styles.itemTitle} data-tone={tab.tone}>
                        <Marker tone={tab.tone} />
                        {item.title}
                        {item.top && (
                          <span className={styles.topPill} data-tooltip={pill.tip}>
                            {pill.label}
                          </span>
                        )}
                      </p>
                      <p className={styles.itemBody}>{item.body}</p>
                    </li>
                  ))}
                </motion.ul>
              )}
            </div>

            <div className={styles.footer}>
              <div className={styles.sum}>
                <span className={styles.sumLabel}>{quote.sumInsuredLabel || labels.sumInsured}</span>
                <span className={styles.sumValue}>{quote.sumInsured}</span>
              </div>
              {/* Price that can't be bought online (D&O assisted): shown with no action. */}
              {quote.priceOnly && quote.price ? (
                <span className={styles.priceOnly}>{quote.price}</span>
              ) : (
                <Button
                  tone={filled ? "primary" : "outline"}
                  onClick={onSelect}
                  onMouseEnter={() => arrowRef.current?.startAnimation()}
                  onMouseLeave={() => arrowRef.current?.stopAnimation()}
                >
                  {quote.price ?? quote.ctaLabel ?? labels.getQuote}
                  <MoveRightIcon ref={arrowRef} size={16} loop className={styles.arrow} />
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </SideDrawer>
  );
}
