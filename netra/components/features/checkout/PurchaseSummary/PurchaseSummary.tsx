"use client";

import { useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { CheckoutSummaryContent } from "@netra/types/checkout";
import type { QuoteCardData } from "@netra/types/quotesPage";
import { TagPill } from "@netra/components/ui/TagPill";
import { IkkatDivider } from "@netra/components/ui/IkkatDivider";
import { ShoppingBagIcon, type ShoppingBagIconHandle } from "@netra/components/icons/ShoppingBagIcon";
import { SquareCheckbox } from "@netra/components/ui/SquareCheckbox";
import { Cross, Tick } from "@netra/components/features/quotes/RiskScore";
import { formatInr } from "@netra/lib/format";
import type { Amounts } from "@netra/lib/gst";
import type { LimitLine } from "@netra/lib/live/limit";
import { splitName } from "@netra/lib/utils";
import { EASE_OUT as EASE } from "@netra/lib/motion";
import { IconButton } from "@netra/components/ui/IconButton";
import { Chevron } from "@netra/components/icons/Chevron";
import styles from "./PurchaseSummary.module.css";

export interface PurchaseSummaryProps {
  content: CheckoutSummaryContent;
  quote: QuoteCardData;
  /** The order's premium, GST, any stamp duty and total; if absent, split from the quote's GST-inclusive price. */
  amounts: Amounts;
  /** Success page coverages. Object items are scored lines, greyed when not met. */
  coverages?: {
    label: string;
    items: (string | { label: string; kind: "coverage" | "exclusion"; met: boolean })[];
  };
  /** Success page: shows the paid amount and folds the details behind a toggle.
   *  `amount` overrides the displayed figure (e.g. a count-up). */
  paid?: { label: string; amount?: ReactNode; invoice?: { label: string; onClick: () => void; onHover?: () => void }; onToggleHover?: () => void; onToggle?: (open: boolean) => void };
  company?: string;
  /** The cover amount ("Limit of Liability"), for the liability products. Left out: no line. */
  limit?: LimitLine;
  /** Animated border beam. Turned off on the success page. */
  beam?: boolean;
  /** Smaller layout for checkout's mobile footer. */
  compact?: boolean;
  footer?: ReactNode;
  below?: ReactNode;
}

const RULE_COLOR = {
  immediate: "var(--color-success)",
  neutral: "var(--color-label-tertiary)",
} as const;

/** Order summary card for checkout and the success page. */
export function PurchaseSummary({ content, quote, amounts, coverages, paid, company, limit, beam = true, compact = false, footer, below }: PurchaseSummaryProps) {
  const bagRef = useRef<ShoppingBagIconHandle>(null);
  const tone = quote.immediate ? "immediate" : "neutral";
  const [line1, line2] = splitName(quote.insurer);
  const productIcon = content.productIconSrc && (
    <span className={styles.productIconCrop} aria-hidden>
      <img src={content.productIconSrc} alt="" className={styles.productIcon} />
    </span>
  );

  const [open, setOpen] = useState(false);
  const toggle = () => {
    setOpen(!open);
    paid?.onToggle?.(!open);
  };
  const rows = (
    <dl className={styles.rows}>
      <div className={styles.row}>
        <dt>{content.premiumLabel}</dt>
        <dd>{formatInr(amounts.premium)}</dd>
      </div>
      <div className={styles.row}>
        <dt>{content.gstLabel}</dt>
        <dd>{formatInr(amounts.gst)}</dd>
      </div>
      {!!amounts.stampDuty && (
        <div className={styles.row}>
          <dt>{content.stampDutyLabel}</dt>
          <dd>{formatInr(amounts.stampDuty)}</dd>
        </div>
      )}
      <div className={styles.row} data-total>
        <dt>{content.totalLabel}</dt>
        <dd>{formatInr(amounts.total)}</dd>
      </div>
    </dl>
  );

  const limitRow = limit && (
    <dl className={`${styles.rows} ${styles.limit}`}>
      <div className={styles.row}>
        <dt>{limit.label}</dt>
        <dd>{limit.value}</dd>
      </div>
    </dl>
  );

  return (
    <div className={styles.column}>
      <div className={styles.beam} data-compact={compact || undefined}>
        {beam && (
          <span className={styles.beamGlow} aria-hidden>
            <span className={styles.beamSpin} />
          </span>
        )}
      <section className={styles.card} data-tone={tone === "neutral" ? undefined : tone} data-paid={paid ? true : undefined} data-compact={compact || undefined}>
        {!compact && !paid && productIcon}
        {(() => {
          const immediate = !!quote.immediate;
          const pills = (
            <div className={styles.pills}>
              {immediate && (
                <TagPill
                  variant="success"
                  className={styles.tag}
                  label={content.immediateLabel}
                  tooltip={content.tips.immediate}
                  icon={<ShoppingBagIcon ref={bagRef} size={12} color="var(--color-success)" />}
                  onMouseEnter={() => bagRef.current?.startAnimation()}
                  onMouseLeave={() => bagRef.current?.stopAnimation()}
                />
              )}
            </div>
          );
          const heading = (
            <div className={styles.heading}>
              <h2 className={styles.title}>{content.title}</h2>
              {company && !compact && <p className={styles.company}>{company}</p>}
            </div>
          );
          return paid ? (
            <div className={styles.headStack}>
              <div className={styles.headRow}>
                {heading}
                <IconButton
                  size="sm"
                  label={open ? content.detailsHideLabel : content.detailsShowLabel}
                  open={open}
                  aria-expanded={open}
                  onClick={toggle}
                  onMouseEnter={paid.onToggleHover}
                >
                  <Chevron dir="down" size={12} />
                </IconButton>
              </div>
            </div>
          ) : (
            <div className={styles.head}>
              {heading}
              {pills}
            </div>
          );
        })()}
        {!paid && <IkkatDivider height={2} unit={19} color={RULE_COLOR[tone]} className={styles.rule} />}

        <div className={styles.product} data-paid={paid ? true : undefined}>
          <p className={styles.productName}>
            <span>{content.productLines[0]}</span>
            <span>{content.productLines[1]}</span>
          </p>
          {(compact || paid) && productIcon}
        </div>

        {paid ? (
          <>
            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  key="details"
                  className={styles.detailsFold}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: EASE }}
                >
                  <div className={styles.details}>
              <div className={styles.insurer} data-paid={paid ? true : undefined}>
                {quote.logoSrc && (
                  <>
                    <img src={quote.logoSrc} alt="" aria-hidden className={styles.logo} />
                    <span className={styles.vr} aria-hidden />
                  </>
                )}
                <p className={styles.insurerName}>
                  <span>{line1}</span>
                  <span>{line2}</span>
                </p>
                {paid ? null : (
                <svg viewBox="0 0 16 16" width="16" height="16" fill="none" role="img" aria-label={content.insurerInfoLabel} className={styles.info} data-tooltip={content.tips.insurer.replace("{insurer}", quote.insurer)}>
                  <circle cx="8" cy="8" r="6.5" stroke="var(--color-info-fill)" strokeWidth="1" />
                  <circle cx="8" cy="5.2" r="0.8" fill="var(--color-info-fill)" />
                  <path d="M8 7.3v4" stroke="var(--color-info-fill)" strokeWidth="1" strokeLinecap="round" />
                </svg>
                )}
              </div>

              {coverages && (
                <div className={styles.coverages}>
                  <div className={styles.coveragesHead}>
                    <span className={styles.coveragesPill}>{coverages.label}</span>
                  </div>
                  <hr className={styles.coveragesRule} />
                  <ul className={styles.coverageList}>
                    {coverages.items.map((c) =>
                      typeof c === "string" ? (
                        <li key={c} className={styles.coverage}>
                          <SquareCheckbox tone="info" state="checked" size={10} />
                          {c}
                        </li>
                      ) : (
                        <li key={`${c.kind}-${c.label}`} className={styles.coverage}>
                          {c.kind === "coverage" ? <Tick size={10} muted={!c.met} /> : <Cross size={10} muted={!c.met} />}
                          {c.label}
                        </li>
                      ),
                    )}
                  </ul>
                </div>
              )}
              {limitRow}
              <div className={styles.prices}>
                <div className={styles.priceHead}>
                  <p className={styles.priceTitle}>{content.priceTitle}</p>
                  {paid.invoice && (
                    <button type="button" className={styles.invoice} onClick={paid.invoice.onClick} onMouseEnter={paid.invoice.onHover}>
                      {paid.invoice.label}
                    </button>
                  )}
                </div>
                {rows}
              </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <div className={styles.paid}>
              <div className={styles.paidTotal}>
                <p className={styles.paidAmount}>{paid.amount ?? formatInr(amounts.total)}</p>
                <p className={styles.paidLabel}>{paid.label}</p>
              </div>
            </div>
          </>
        ) : (
          <>
        <div className={styles.insurer} data-paid={paid ? true : undefined}>
          {quote.logoSrc && (
            <>
              <img src={quote.logoSrc} alt="" aria-hidden className={styles.logo} />
              <span className={styles.vr} aria-hidden />
            </>
          )}
          <p className={styles.insurerName}>
            <span>{line1}</span>
            <span>{line2}</span>
          </p>
          {paid ? null : (
          <svg viewBox="0 0 16 16" width="16" height="16" fill="none" role="img" aria-label={content.insurerInfoLabel} className={styles.info} data-tooltip={content.tips.insurer.replace("{insurer}", quote.insurer)}>
            <circle cx="8" cy="8" r="6.5" stroke="var(--color-info-fill)" strokeWidth="1" />
            <circle cx="8" cy="5.2" r="0.8" fill="var(--color-info-fill)" />
            <path d="M8 7.3v4" stroke="var(--color-info-fill)" strokeWidth="1" strokeLinecap="round" />
          </svg>
          )}
        </div>

        {coverages && (
          <div className={styles.coverages}>
            <div className={styles.coveragesHead}>
              <span className={styles.coveragesPill}>{coverages.label}</span>
            </div>
            <hr className={styles.coveragesRule} />
            <ul className={styles.coverageList}>
              {coverages.items.map((c) =>
                typeof c === "string" ? (
                  <li key={c} className={styles.coverage}>
                    <SquareCheckbox tone="info" state="checked" size={10} />
                    {c}
                  </li>
                ) : (
                  <li key={`${c.kind}-${c.label}`} className={styles.coverage}>
                    {c.kind === "coverage" ? <Tick size={10} muted={!c.met} /> : <Cross size={10} muted={!c.met} />}
                    {c.label}
                  </li>
                ),
              )}
            </ul>
          </div>
        )}
        {limitRow}
        <div className={styles.prices}>
          <p className={styles.priceTitle}>{content.priceTitle}</p>
          {rows}
        </div>
          </>
        )}
        {footer && <div className={styles.footer}>{footer}</div>}
      </section>
        {beam && (
          <span className={styles.beamRing} aria-hidden>
            <span className={styles.beamSpin} />
          </span>
        )}
      </div>
      {/* Its own card (RM card or payment note), spanning the column. */}
      {below}
    </div>
  );
}
