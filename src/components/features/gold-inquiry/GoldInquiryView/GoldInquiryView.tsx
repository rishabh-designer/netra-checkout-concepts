"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { useCaseHref } from "@/lib/use-case-href";
import { useProduct } from "@/lib/use-product";
import { priceFeed } from "@/lib/pricing";
import { useDemoNotice } from "@/lib/demo-notice";
import { goldDetailsKey, dataCase, useQuoteFlow } from "@/lib/quote-flow";
import { resetCheckoutClock } from "@/components/features/checkout/useCheckoutClock";
import { BreadcrumbTrail } from "@/components/ui/BreadcrumbTrail";
import { IkkatDivider } from "@/components/ui/IkkatDivider";
import { QuotesHeader } from "@/components/features/quotes/QuotesHeader";
import { QuoteCard, type QuoteCardLabels } from "@/components/features/quotes/QuoteCard";
import { AdditionalDetailsDrawer } from "@/components/features/quotes/GoldGate";
import type { GoldInquiryContent } from "@/types/goldInquiry";
import type { QuoteCardData, QuotesFeedContent, QuotesHeaderContent } from "@/types/quotesPage";
import { BackButton } from "@/components/ui/BackButton";
import styles from "./GoldInquiryView.module.css";
import { Chevron } from "@/components/icons/Chevron";
import { ArrowRight } from "@/components/icons/ArrowRight";
import { IconButton } from "@/components/ui/IconButton";
import { Button, ButtonLink } from "@/components/ui/Button";

export interface GoldInquiryViewProps {
  content: GoldInquiryContent;
  header: QuotesHeaderContent;
  /** The Quotes feed: the case's other quotes and their card labels. */
  feed: QuotesFeedContent;
  quotesHref: string;
  /** "gold" (Case B's Gold Quote, the default) or "quote": an offline
   *  quote's Get Quote, a quote request to the insurer the user picked. */
  variant?: "gold" | "quote";
}

/** "Quote Requested! Sit Back…": the exclamation ends the first line where
 *  the title wraps (the break shows on narrower screens only). */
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

/** A button's trailing arrow, at its label's size (14, or 12 in the header). */
const Arrow = ({ size = 14 }: { size?: number }) => <ArrowRight size={size} />;

const PagerChevron = ({ flip = false, size = 16 }: { flip?: boolean; size?: number }) => (
  <Chevron dir={flip ? "left" : "right"} size={size} />
);

/** Were Case B's Additional Details sent (Unlock Quote), or skipped for a call? */
const readDetailsSent = () => {
  try {
    return window.sessionStorage.getItem(goldDetailsKey()) !== null;
  } catch {
    return false;
  }
};
const noSubscribe = () => () => {};

/**
 * GoldInquiryView — the page after "Unlock Price" (Figma 642:30248). Case B's
 * Gold Quote can't be priced online yet, so the details are saved and an
 * expert calls to finish it: a thank-you card (what happens next, a questions
 * pill, the inquiry summary: Risk Report in progress, Additional Details
 * missing or verifying), the case's other
 * quotes in a scrolling row (Immediate Purchase ones still check out), and a side column
 * with Need Help contacts and a Rate Your Experience card.
 * Usage: <GoldInquiryView content={c} header={q.header} feed={q.feed} quotesHref="/…/quotes" />
 */
export function GoldInquiryView({ content, header, feed: baseFeed, quotesHref, variant = "gold" }: GoldInquiryViewProps) {
  const { result, selectedQuote, setSelectedQuote, setCheckout } = useQuoteFlow();
  const router = useRouter();
  const href = useCaseHref();
  const notify = useDemoNotice();
  // The quotes this flow runs on (an existing customer's are Case A's).
  const caseId = result && dataCase(result.caseId);
  const sumInsured = result?.values?.["coverage"] || undefined;
  // Priced for this business, as on the Quotes page.
  const feed = priceFeed(baseFeed, { sumInsured, turnover: result?.values?.["turnover"] });
  const detailsSent = useSyncExternalStore(noSubscribe, readDetailsSent, () => false);
  // The cards' price-bar detail and its stat: the Sum Insured (D&O), or the
  // product's own answer (Workmen's Compensation: the Policy Period).
  const { basePath, features } = useProduct();
  const { cardMeta: meta, instantQuotes } = features;
  const answer = result?.values?.[meta.key];
  // A rupee amount typed in the flow (Engineering's project value) gets its sign.
  const cardMeta = (answer && !instantQuotes && !answer.startsWith("₹") ? `₹${answer}` : answer) || meta.fallback || undefined;

  const allQuotes = ((caseId && feed.quotesByCase?.[caseId]) ?? feed.quotes).map((q) => (cardMeta ? { ...q, sumInsured: cardMeta } : q));
  // Quote request: the offline insurer picked on the Quotes page (else the
  // first offline one); it drops out of Other Quotes.
  const isRequest = variant === "quote";
  const onSale = (q: QuoteCardData) => !!q.immediate && !!feed.checkoutHref;
  const requested = isRequest ? (selectedQuote && !onSale(selectedQuote) ? selectedQuote : allQuotes.find((q) => !onSale(q))) : undefined;
  const quotes = requested ? allQuotes.filter((q) => q.insurer !== requested.insurer) : allQuotes;
  const fill = (text: string) => text.replace("{insurer}", requested?.insurer ?? "").replace("{price}", requested?.price ?? "");
  const labels: QuoteCardLabels = {
    markSrc: feed.titleIconSrc,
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
    personalizedCount: feed.personalizedCountLabel,
  };
  // Immediate Purchase quotes still check out from here; every other
  // insurer asks the underwriting questions, then requests the quote.
  const [requestFor, setRequestFor] = useState<QuoteCardData | null>(null);
  const [requestOpen, setRequestOpen] = useState(false);
  const checkoutFor = (q: QuoteCardData) =>
    onSale(q)
      ? () => {
          setSelectedQuote(q);
          setCheckout({});
          resetCheckoutClock();
          router.push(href(feed.checkoutHref));
        }
      : () => {
          setRequestFor(q);
          setRequestOpen(true);
        };
  const sendRequest = () => {
    if (!requestFor) return;
    setSelectedQuote(requestFor);
    setRequestOpen(false);
    router.push(href(feed.quoteInquiryHref));
  };

  // Other Quotes: the arrows page the row by one card.
  const rowRef = useRef<HTMLDivElement>(null);
  // Each arrow greys out at its end of the row.
  // "Showing N of M" counts up to the last card fully in view.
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
  }, []);
  const page = (dir: 1 | -1) => {
    const row = rowRef.current;
    const card = row?.firstElementChild as HTMLElement | null;
    if (row && card) row.scrollBy({ left: dir * (card.offsetWidth + 24), behavior: "smooth" });
  };

  const [rating, setRating] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const [before, after = ""] = content.questions.text.split("{email}");
  const { inquiry, quoteRequest } = content;
  const crumbs = content.breadcrumb.map((b) => (b.href ? { ...b, href: href(b.href) } : b));
  const breadcrumb = isRequest
    ? crumbs.map((b, i, all) => (i === all.length - 1 ? { label: quoteRequest.breadcrumbCurrent } : b))
    : crumbs;
  const steps = isRequest ? (requested?.price ? quoteRequest.pricedSteps : quoteRequest.steps).map(fill) : content.steps;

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
          {/* Thank-you card (642:32710) */}
          <section className={styles.thanks}>
            <div className={styles.topRow}>
              {/* No quotes to go back to without instant ones. */}
              <BackButton href={instantQuotes ? quotesHref : basePath}>{content.backLabel}</BackButton>
              <BreadcrumbTrail items={breadcrumb} variant="slash" />
            </div>

            <div className={styles.content}>
              <div className={styles.rule}>
                <IkkatDivider unit={32} height={4} className={styles.ruleMarks} />
              </div>
              <div className={styles.titleBlock}>
                <h1 className={styles.title}>{breakAfterExclaim(isRequest ? quoteRequest.title : content.title, styles.titleBreak)}</h1>
                <p className={styles.intro}>{content.intro}</p>
              </div>
              <div className={styles.inquiryHead} data-variant={isRequest ? "quote" : undefined}>
                <h2 className={styles.inquiryTitle}>{isRequest ? quoteRequest.inquiryTitle : inquiry.title}</h2>
                {/* A priced request (e.g. Royal Sundaram) only waits on payment. */}
                {isRequest && requested?.price ? (
                  <button type="button" className={styles.expert} onClick={() => notify("paymentLink")}>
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
                    {/* eslint-disable-next-line @next/next/no-img-element */}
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
                <div className={styles.stat}>
                  <dt className={styles.statLabel}>{inquiry.sumInsuredLabel}</dt>
                  <dd className={styles.statValue}>{cardMeta ?? quotes[0]?.sumInsured}</dd>
                </div>
                {isRequest ? (
                  <>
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
                  </>
                ) : (
                  <>
                    <div className={styles.stat}>
                      <dt className={styles.statLabel}>{inquiry.riskReportLabel}</dt>
                      <dd className={styles.statValue}>{inquiry.riskReportValue}</dd>
                    </div>
                    <div className={styles.stat}>
                      <dt className={styles.statLabel}>{inquiry.detailsLabel}</dt>
                      <dd className={styles.statPending}>{detailsSent ? inquiry.detailsVerifying : inquiry.detailsMissing}</dd>
                    </div>
                  </>
                )}
              </dl>
            </div>
          </section>

          {/* Other Quotes for This Policy (642:32815) */}
          {instantQuotes && (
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
                <div key={q.insurer} className={styles.cell}>
                  <QuoteCard mini quote={q} labels={labels} onSelect={checkoutFor(q)} />
                </div>
              ))}
            </div>
          </section>
          )}
        </main>
        <AdditionalDetailsDrawer open={requestOpen} content={feed.quoteRequestDrawer} onClose={() => setRequestOpen(false)} onProceed={sendRequest} priced={!!requestFor?.price} />

        <aside className={styles.aside}>
          {/* Need Help (642:32448) */}
          <div className={styles.help}>
            <div className={styles.helpTop}>
              <div className={styles.helpText}>
                <p className={styles.helpTitle}>{content.needHelp.title}</p>
                <p className={styles.helpSub}>{content.needHelp.subtitle}</p>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={content.needHelp.avatarsSrc} alt={content.needHelp.avatarsAlt} className={styles.avatars} />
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
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.iconSrc} alt="" aria-hidden width={12} height={12} />
                </a>
              ))}
            </div>
          </div>

          {/* Rate Your Experience (642:32530) */}
          {/* Once sent: the badge turns a lap and the payment-success green
              beam runs round the card. */}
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
              {/* The scalloped seal turns slowly; a still copy clipped to
                  the centre keeps the shield upright over it. */}
              <span className={styles.rateBadge} aria-hidden>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={content.rate.badgeSrc} alt="" width={56} height={56} className={styles.rateSeal} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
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
                <button type="button" className={styles.submit} disabled={!rating} data-tooltip={rating ? undefined : content.rate.submitBlockedTip} onClick={() => setSent(true)}>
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
      {/* Phones: the request and its one action pinned to the screen's foot
          (Figma 746:41285), in place of the head in the card. */}
      {isRequest && (
        <footer className={styles.requestFooter}>
          <h2 className={styles.requestFooterTitle}>{quoteRequest.inquiryTitle}</h2>
          {requested?.price ? (
            <Button tone="secondary" arrow block onClick={() => notify("paymentLink")}>
              {quoteRequest.paymentLinkLabel}
            </Button>
          ) : (
            <ButtonLink tone="secondary" arrow block href={content.expertHref}>
              {inquiry.ctaLabel}
            </ButtonLink>
          )}
        </footer>
      )}
    </div>
  );
}
