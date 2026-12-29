"use client";

import { useEffect, useRef, useState } from "react";
import { BreadcrumbTrail } from "@netra/components/ui/BreadcrumbTrail";
import { IkkatDivider } from "@netra/components/ui/IkkatDivider";
import { QuotesHeader } from "@netra/components/features/quotes/QuotesHeader";
import { QuoteCard, type QuoteCardLabels } from "@netra/components/features/quotes/QuoteCard";
import type { GoldInquiryContent } from "@netra/types/goldInquiry";
import type { QuoteCardData, QuotesFeedContent, QuotesHeaderContent } from "@netra/types/quotesPage";
import { BackButton } from "@netra/components/ui/BackButton";
import styles from "./GoldInquiryView.module.css";
import { Chevron } from "@netra/components/icons/Chevron";
import { ArrowRight } from "@netra/components/icons/ArrowRight";
import { IconButton } from "@netra/components/ui/IconButton";
import { Button, ButtonLink } from "@netra/components/ui/Button";

/** The Thank You page's live data and actions. */
export interface LiveInquiry {
  /** The insurer the customer chose. If it has a price, it is waiting on a payment link. */
  requested: QuoteCardData | null;
  /** All quotes; the requested one is left out of Other Quotes. */
  quotes: QuoteCardData[];
  productName: string;
  productHref: string;
  onChoose: (quote: QuoteCardData) => void;
  /** Absent when our team contacts the customer to finish the purchase (no payment link). */
  onPaymentLink?: () => void;
  /** True while the payment link request is in flight. */
  sendingPaymentLink: boolean;
  /** Saves a rating ("Excellent" | "Good" | "Bad"); resolves true once saved. */
  onRate: (rating: string) => Promise<boolean>;
}

export interface GoldInquiryViewProps {
  content: GoldInquiryContent;
  header: QuotesHeaderContent;
  /** Quotes feed copy, used for the card labels. */
  feed: QuotesFeedContent;
  quotesHref: string;
  live: LiveInquiry;
}

/** Adds a line break after "! " in the title (the break shows on narrow screens only). */
function breakAfterExclaim(title: string, breakClass: string) {
  const at = title.indexOf("! ");
  if (at < 0) return title;
  return (
    <>
      {title.slice(0, at + 2)}
      <br className={breakClass} />
      {title.slice(at + 2)}
    </>
  );
}

const Arrow = ({ size = 14 }: { size?: number }) => <ArrowRight size={size} />;

const PagerChevron = ({ flip = false, size = 16 }: { flip?: boolean; size?: number }) => (
  <Chevron dir={flip ? "left" : "right"} size={size} />
);

/** The breadcrumb's Live Quotes link. */
const quotesCrumbHref = "/quotes/";

/** Thank You page shown after a quote request. */
export function GoldInquiryView({ content: baseContent, header, feed, quotesHref, live }: GoldInquiryViewProps) {
  // Fill the product name into the breadcrumb and the request summary.
  const content = {
    ...baseContent,
    breadcrumb: baseContent.breadcrumb.map((b) => ({
      ...b,
      label: b.label.replace("{product}", live.productName),
      href: b.href?.replace("{productHref}", live.productHref),
    })),
    inquiry: { ...baseContent.inquiry, policyValue: live.productName || baseContent.inquiry.policyValue },
  };
  const requested = live.requested ?? undefined;
  const quotes = requested ? live.quotes.filter((q) => q.id !== requested.id) : live.quotes;
  const fill = (text: string) => text.replace("{insurer}", requested?.insurer ?? "").replace("{price}", requested?.price ?? "");
  const labels: QuoteCardLabels = {
    sumInsured: feed.sumInsuredLabel,
    getQuote: feed.getQuoteLabel,
    compare: feed.compareLabel,
    comparisonUnavailable: feed.comparisonUnavailableLabel,
    immediatePurchase: feed.immediatePurchaseLabel,
    territory: feed.territoryLabels,
    tips: feed.cardTips,
    topCoverages: feed.topCoveragesLabel,
    viewCoverages: feed.viewCoveragesLabel,
    coverageCount: feed.coverageCountLabel,
  };

  const rowRef = useRef<HTMLDivElement>(null);
  const hasOthers = quotes.length > 0;
  // Whether the row is at either end (to disable the arrows), and how many cards are fully visible.
  const [ends, setEnds] = useState({ start: true, end: false, shown: 0 });
  const syncEnds = () => {
    const row = rowRef.current;
    if (!row) return;
    const right = row.getBoundingClientRect().right;
    const cells = Array.from(row.children) as HTMLElement[];
    const shown = cells.filter((c) => c.getBoundingClientRect().right <= right + 1).length;
    setEnds({ start: row.scrollLeft <= 1, end: row.scrollLeft + row.clientWidth >= row.scrollWidth - 1, shown });
  };
  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const ro = new ResizeObserver(syncEnds);
    ro.observe(row);
    return () => ro.disconnect();
  }, [hasOthers]);
  const page = (dir: 1 | -1) => {
    const row = rowRef.current;
    const card = row?.firstElementChild as HTMLElement | null;
    if (row && card) row.scrollBy({ left: dir * (card.offsetWidth + 24), behavior: "smooth" });
  };

  const [rating, setRating] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [savingRating, setSavingRating] = useState(false);

  const [before, after = ""] = content.questions.text.split("{email}");
  const { inquiry, quoteRequest } = content;
  // No quotes at all (an expert sends them): back to the product page, and no Live Quotes crumb.
  const home = !requested && !live.quotes.length;
  const breadcrumb = content.breadcrumb
    .filter((b) => !(home && b.href === quotesCrumbHref))
    .map((b, i, all) => (i === all.length - 1 ? { label: quoteRequest.breadcrumbCurrent } : b));
  const sumInsured = requested?.sumInsured || quotes[0]?.sumInsured;
  const steps = (requested?.price ? quoteRequest.pricedSteps : requested ? quoteRequest.steps : quoteRequest.expertSteps).map(fill);
  // A priced request needs only payment, unless our team finishes the purchase with the customer.
  const paymentLink = requested?.price ? live.onPaymentLink : undefined;

  return (
    <div className={styles.page}>
      <QuotesHeader
        content={{ ...header, ctaLabel: content.headerCtaLabel }}
        onCta={() => window.location.assign(content.expertHref)}
        icon={<Arrow size={12} />}
        iconAfter
      />
      <div className={styles.body}>
        <main className={styles.main}>
          <section className={styles.thanks}>
            <div className={styles.topRow}>
              <BackButton href={home ? live.productHref : quotesHref}>{home ? content.backHomeLabel : content.backLabel}</BackButton>
              <BreadcrumbTrail items={breadcrumb} variant="slash" />
            </div>

            <div className={styles.content}>
              <div className={styles.rule}>
                <IkkatDivider unit={32} height={4} className={styles.ruleMarks} />
              </div>
              <div className={styles.titleBlock}>
                <h1 className={styles.title}>{breakAfterExclaim(quoteRequest.title, styles.titleBreak)}</h1>
                <p className={styles.intro}>{content.intro}</p>
              </div>
              <div className={styles.inquiryHead} data-variant="quote">
                <h2 className={styles.inquiryTitle}>{quoteRequest.inquiryTitle}</h2>
                {paymentLink ? (
                  <button type="button" className={styles.expert} disabled={live.sendingPaymentLink} aria-busy={live.sendingPaymentLink} onClick={() => paymentLink()}>
                    {quoteRequest.paymentLinkLabel}
                    <Arrow />
                  </button>
                ) : (
                  <a href={content.expertHref} className={styles.expert}>
                    {inquiry.ctaLabel}
                    <Arrow />
                  </a>
                )}
              </div>
              <ul className={styles.steps}>
                {steps.map((step) => (
                  <li key={step} className={styles.step}>
                    <img src={content.tickSrc} alt="" aria-hidden className={styles.tick} />
                    {step}
                  </li>
                ))}
              </ul>
              <a href={`mailto:${content.questions.email}`} className={styles.questions}>
                <span>
                  {before}
                  <span className={styles.email}>{content.questions.email}</span>
                  {after}
                </span>
                <PagerChevron />
              </a>

              <dl className={styles.stats}>
                {requested && (
                  <div className={styles.stat}>
                    <dt className={styles.statLabel}>{quoteRequest.insurerLabel}</dt>
                    <dd className={styles.statValue}>{requested.insurer}</dd>
                  </div>
                )}
                <div className={styles.stat}>
                  <dt className={styles.statLabel}>{inquiry.policyLabel}</dt>
                  <dd className={styles.statValue}>{inquiry.policyValue}</dd>
                </div>
                {sumInsured && (
                  <div className={styles.stat}>
                    <dt className={styles.statLabel}>{inquiry.sumInsuredLabel}</dt>
                    <dd className={styles.statValue}>{sumInsured}</dd>
                  </div>
                )}
                {requested?.price && (
                  <div className={styles.stat}>
                    <dt className={styles.statLabel}>{quoteRequest.priceLabel}</dt>
                    <dd className={styles.statValue}>{requested.price}</dd>
                  </div>
                )}
                <div className={styles.stat}>
                  <dt className={styles.statLabel}>{quoteRequest.statusLabel}</dt>
                  <dd className={styles.statPending}>{quoteRequest.statusValue}</dd>
                </div>
              </dl>
            </div>
          </section>

          {hasOthers && (
            <section className={styles.others}>
              <div className={styles.othersHead}>
                <h2 className={styles.othersTitle}>{content.otherQuotes.title.replace("{total}", String(quotes.length))}</h2>
                <div className={styles.nav}>
                  <IconButton size="sm" label={content.otherQuotes.prevLabel} onClick={() => page(-1)} disabled={ends.start}>
                    <PagerChevron flip size={12} />
                  </IconButton>
                  <IconButton size="sm" label={content.otherQuotes.nextLabel} onClick={() => page(1)} disabled={ends.end}>
                    <PagerChevron size={12} />
                  </IconButton>
                </div>
              </div>
              <div ref={rowRef} className={styles.row} onScroll={syncEnds}>
                {quotes.map((q) => (
                  <div key={q.id} className={styles.cell}>
                    <QuoteCard mini quote={q} labels={labels} onSelect={() => live.onChoose(q)} />
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>

        <aside className={styles.aside}>
          <div className={styles.help}>
            <div className={styles.helpTop}>
              <div className={styles.helpText}>
                <p className={styles.helpTitle}>{content.needHelp.title}</p>
                <p className={styles.helpSub}>{content.needHelp.subtitle}</p>
              </div>
              <img loading="lazy" decoding="async" src={content.needHelp.avatarsSrc} alt={content.needHelp.avatarsAlt} className={styles.avatars} />
            </div>
            <hr className={styles.helpRule} />
            <div className={styles.contacts}>
              {content.needHelp.contacts.map((c) => (
                <a
                  key={c.label}
                  href={c.href}
                  className={c.primary ? styles.contactPrimary : styles.contact}
                  {...(c.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                >
                  {c.label}
                  <img src={c.iconSrc} alt="" aria-hidden width={12} height={12} />
                </a>
              ))}
            </div>
          </div>

          <div className={styles.rateWrap}>
          {sent && (
            <span className={styles.beamGlow} aria-hidden>
              <span className={styles.beamSpin} />
            </span>
          )}
          <div className={styles.rate} data-sent={sent || undefined}>
            <div className={styles.rateTop}>
              <div className={styles.rateText}>
                <p className={styles.rateTitle}>{content.rate.title}</p>
                <p className={styles.rateSub}>{content.rate.subtitle}</p>
              </div>
              {/* The seal spins; a still copy clipped to the centre keeps the shield upright. */}
              <span className={styles.rateBadge} aria-hidden>
                <img src={content.rate.badgeSrc} alt="" width={56} height={56} className={styles.rateSeal} />
                <img src={content.rate.badgeSrc} alt="" width={56} height={56} className={styles.rateShield} />
              </span>
            </div>
            {sent ? (
              <p className={styles.rateThanks}>{content.rate.thanks}</p>
            ) : (
              <>
                <div className={styles.options} role="radiogroup" aria-label={content.rate.title}>
                  {content.rate.options.map((o) => (
                    <button
                      key={o}
                      type="button"
                      role="radio"
                      aria-checked={rating === o}
                      className={styles.option}
                      data-on={rating === o || undefined}
                      onClick={() => setRating(o)}
                    >
                      {o}
                    </button>
                  ))}
                </div>
                <hr className={styles.rateRule} />
                <button type="button" className={styles.submit} disabled={savingRating} aria-disabled={!rating || undefined} aria-busy={savingRating} data-tooltip={rating ? undefined : content.rate.submitBlockedTip} onClick={async () => {
                    if (!rating) return;
                    setSavingRating(true);
                    // The backend expects just the word ("☹️ Bad" → "Bad").
                    const saved = await live.onRate(rating.replace(/^[^A-Za-z]+/, "")).catch(() => false);
                    setSavingRating(false);
                    if (saved) setSent(true);
                  }}>
                  {content.rate.submitLabel}
                </button>
              </>
            )}
            {sent && (
              <span className={styles.beamRing} aria-hidden>
                <span className={styles.beamSpin} />
              </span>
            )}
          </div>
          </div>
        </aside>
      </div>
      {/* Phones only: the request and its action, pinned to the bottom of the screen. */}
      <footer className={styles.requestFooter}>
        <h2 className={styles.requestFooterTitle}>{quoteRequest.inquiryTitle}</h2>
        {paymentLink ? (
          <Button tone="secondary" arrow block disabled={live.sendingPaymentLink} aria-busy={live.sendingPaymentLink} onClick={() => paymentLink()}>
            {quoteRequest.paymentLinkLabel}
          </Button>
        ) : (
          <ButtonLink tone="secondary" arrow block href={content.expertHref}>
            {inquiry.ctaLabel}
          </ButtonLink>
        )}
      </footer>
    </div>
  );
}
