"use client";

import { useEffect, useId, useRef, useState } from "react";
import { DitherImage } from "@netra/components/ui/DitherImage";
import type { QuoteCardData, QuoteTerritory } from "@netra/types/quotesPage";
import { IkkatDivider } from "@netra/components/ui/IkkatDivider";
import { MoveRightIcon, type MoveRightIconHandle } from "@netra/components/icons/MoveRightIcon";
import { splitName } from "@netra/lib/utils";
import { quoteMatch } from "@netra/lib/risk-fit";
import { ShoppingBagIcon } from "@netra/components/icons/ShoppingBagIcon";
import { BookOpenIcon } from "@netra/components/icons/BookOpenIcon";
import styles from "./QuoteCard.module.css";
import { Chevron } from "@netra/components/icons/Chevron";

/** Splits the name over two lines; a two-word name stays on one line, with a blank second line to keep card heights equal. */
const nameLines = (name: string): [string, string] =>
  name.trim().split(/\s+/).length <= 2 ? [name, "\u00a0"] : splitName(name);

function ChipChevron() {
  return <Chevron dir="right" size={12} />;
}

const RULE_COLOR = {
  immediate: "var(--color-success)",
  priced: "var(--color-brand-primary)",
  quote: "var(--color-label-tertiary)",
} as const;

export interface QuoteCardLabels {
  sumInsured: string;
  getQuote: string;
  compare: string;
  /** Shown in place of the compare checkbox on offline quotes. */
  comparisonUnavailable: string;
  immediatePurchase: string;
  /** Omit to hide territory tags. */
  territory?: Record<QuoteTerritory, string>;
  /** Coverages heading when there's no count (offline quotes). */
  topCoverages: string;
  /** Coverages chip text on offline quotes. */
  viewCoverages?: string;
  /** Coverages chip on a quote with no features data. */
  viewFeature?: string;
  /** `{count}` is replaced with the number of coverages. */
  coverageCount: string;
  /** Used once the risk is scored; `{met}` is the number of key features met. */
  riskFit?: string;
  riskFitChip?: string;
  coverageMatch?: string;
  tips?: { immediate: string; compareOff: string; compareFull: string; territory: Record<QuoteTerritory, string> };
}

export interface QuoteCardProps {
  quote: QuoteCardData;
  labels: QuoteCardLabels;
  /** Opens the policy details modal for this quote. */
  onViewFeatures?: () => void;
  /** Starts checkout (priced quotes) or the Gold flow. */
  onSelect?: () => void;
  /** True while checkout is being prepared. */
  busy?: boolean;
  /** Compact card (no coverages row, rule or footer), used for "Other Quotes" on the Gold Inquiry page. */
  mini?: boolean;
  /** Controlled by the feed's compare bar; without `onToggleCompare` the state is local. */
  compared?: boolean;
  onToggleCompare?: () => void;
  /** The compare bar is full, so unselected cards can't be added. */
  compareFull?: boolean;
}

/** Text for the coverages chip; `chip` uses the card's "View …" wording for scored quotes. */
export function coverageChipLabel(quote: QuoteCardData, labels: QuoteCardLabels, chip = false) {
  const fitLabel = chip ? (labels.riskFitChip ?? labels.riskFit) : labels.riskFit;
  if (quote.riskFit && fitLabel) {
    return fitLabel.replace("{met}", String(quote.riskFit.met)).replace("{total}", String(quote.riskFit.total));
  }
  const count = quote.coverages?.length ?? 0;
  if (!count) return labels.topCoverages;
  return labels.coverageCount.replace("{count}", String(count));
}

/** Hover shimmer timings: a burst on entry, then a calmer level while hovered. */
const SHINE_BURST_MS = 380;
const SHINE_REST = 0.35;
const SHINE_FADE_MS = 280;

/** One insurer quote in the quotes grid. `data-reveal` attributes are used by RevealCard for the entrance animation. */
export function QuoteCard({ quote, labels, onViewFeatures, onSelect, busy = false, mini = false, compared: comparedProp, onToggleCompare, compareFull = false }: QuoteCardProps) {
  const arrowRef = useRef<MoveRightIconHandle>(null);
  // Used as aria-describedby so screen readers say whose quote each button acts on.
  const nameId = useId();
  const [comparedLocal, setComparedLocal] = useState(false);
  const compared = onToggleCompare ? !!comparedProp : comparedLocal;
  const toggleCompare = onToggleCompare ?? (() => setComparedLocal((v) => !v));
  const compareLocked = compareFull && !compared;

  const tone = quote.immediate ? "immediate" : quote.price ? "priced" : "quote";
  const filled = !!quote.price;
  const productIcon = quote.productIconSrc;

  const match = quoteMatch(quote);
  const tags = [
    tone === "immediate" && (
      <span key="immediate" className={styles.tab} data-tone="immediate" data-reveal="pill" data-tooltip={labels.tips?.immediate}>
        <ShoppingBagIcon size={10} color="var(--color-success)" />
        {labels.immediatePurchase}
      </span>
    ),
    match !== undefined && labels.coverageMatch && (
      <span key="match" className={styles.tab} data-tone="match" data-reveal="pill">
        <BookOpenIcon size={12} />
        {labels.coverageMatch.replace("{value}", String(match))}
      </span>
    ),
  ].filter(Boolean);
  // Badges go on the logo row: a third tag at the top doesn't fit and gets cropped.
  const badges = quote.badges?.length ? (
    <span className={styles.badges}>
      {quote.badges.map((badge) => (
        <span key={badge} className={styles.badge} data-reveal="pill">
          {badge}
        </span>
      ))}
    </span>
  ) : null;
  const tag = tags.length ? <span className={styles.tabs}>{tags}</span> : null;

  // D&O assisted quotes show a price that can't be bought online, so no button.
  const priceButton = quote.priceOnly && quote.price ? (
    <span className={styles.priceOnly}>{quote.price}</span>
  ) : (
    <button type="button" className={filled ? styles.buttonFilled : styles.buttonOutline} onClick={onSelect} disabled={busy} aria-busy={busy || undefined} aria-describedby={nameId}>
      {quote.price ?? quote.ctaLabel ?? labels.getQuote}
      <MoveRightIcon ref={arrowRef} size={14} loop className={styles.arrow} />
    </button>
  );

  const compare = quote.comparable ? (
    <button
      type="button"
      className={styles.compare}
      aria-pressed={compared}
      aria-describedby={nameId}
      disabled={compareLocked}
      data-tooltip={compareLocked ? labels.tips?.compareFull : undefined}
      onClick={toggleCompare}
    >
      <span className={styles.checkbox} data-checked={compared || undefined} aria-hidden>
        {compared && (
          <svg viewBox="0 0 12 12" width="12" height="12" fill="none">
            <path d="m3.4 6.2 1.7 1.7 3.5-3.8" stroke="var(--color-label-inverse)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
      {labels.compare}
    </button>
  ) : (
    <span className={styles.compareOff} data-tooltip={labels.tips?.compareOff}>
      <span className={styles.checkboxOff} aria-hidden />
      {labels.comparisonUnavailable}
    </span>
  );

  // Hover shimmer on the product's mark. The canvas only mounts while hovered and fades out before unmounting.
  const [shine, setShine] = useState<"off" | "on" | "leaving">("off");
  const shineEnergy = useRef(0);
  const shineTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(shineTimer.current), []);
  const hover = {
    onMouseEnter: () => {
      arrowRef.current?.startAnimation();
      window.clearTimeout(shineTimer.current);
      shineEnergy.current = 1;
      setShine("on");
      shineTimer.current = window.setTimeout(() => (shineEnergy.current = SHINE_REST), SHINE_BURST_MS);
    },
    onMouseLeave: () => {
      arrowRef.current?.stopAnimation();
      window.clearTimeout(shineTimer.current);
      setShine("leaving");
      shineTimer.current = window.setTimeout(() => setShine("off"), SHINE_FADE_MS);
    },
  };

  const card = (
    <article
      className={styles.card}
      data-tone={tone}
      {...hover}
    >
      <span className={styles.markClip} aria-hidden>
        {productIcon && <img loading="lazy" decoding="async" src={productIcon} alt="" className={styles.mark} />}
        {productIcon && shine !== "off" && (
          <DitherImage
            src={productIcon}
            width={130}
            height={130}
            energy={shineEnergy}
            className={`${styles.markShine} ${shine === "leaving" ? styles.markShineOut : ""}`}
          />
        )}
      </span>
      {/* The row keeps its height even without tags, so logos line up across cards. */}
      <div className={styles.tabRow}>{tag}</div>

      <div className={styles.inner}>
        <div className={styles.head}>
          <div className={styles.brand}>
            {quote.logoSrc ? (
              <img loading="lazy" decoding="async" src={quote.logoSrc} alt="" aria-hidden className={styles.logo} data-reveal="item" />
            ) : (
              <span className={styles.logoSlot} aria-hidden />
            )}
            {badges}
          </div>
          <h3 id={nameId} className={styles.name} title={quote.insurer}>
            {nameLines(quote.insurer).map((line, i) => (
              <span key={i} className={styles.nameLine} data-reveal="item">{line}</span>
            ))}
          </h3>
        </div>

        <div className={styles.body}>
          {!mini && (
            <>
              <div className={styles.foot} data-reveal="coverage">
                <button type="button" className={styles.chip} onClick={onViewFeatures} aria-haspopup="dialog" aria-describedby={nameId}>
                  {quote.noFeatures && labels.viewFeature
                    ? labels.viewFeature
                    : !quote.coverages?.length && !quote.riskFit && labels.viewCoverages
                      ? labels.viewCoverages
                      : coverageChipLabel(quote, labels, true)}
                  <ChipChevron />
                </button>
                {compare}
              </div>

              <div className={styles.rule} data-reveal="rule">
                <IkkatDivider height={3} unit={15.5} color={RULE_COLOR[tone]} />
              </div>
            </>
          )}

          <div className={styles.bar} data-reveal="bar">
            <div className={styles.sum}>
              <span className={styles.sumLabel}>{quote.sumInsuredLabel || labels.sumInsured}</span>
              <span className={styles.sumValue}>{quote.sumInsured}</span>
            </div>
            {priceButton}
          </div>
        </div>
      </div>
    </article>
  );

  return card;
}
