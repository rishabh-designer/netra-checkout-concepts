"use client";

import { Fragment, useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, animate, motion, useReducedMotion } from "motion/react";
import type { CheckoutContent } from "@/types/checkout";
import type { QuoteCardData } from "@/types/quotesPage";
import { useRouter } from "next/navigation";
import { mirrorCase, useQuoteFlow } from "@/lib/quote-flow";
import { wcHolderKey, wcPathOf } from "@/lib/wc-checkout";
import { useDemoNotice } from "@/lib/demo-notice";
import { formatInr, splitPrice } from "@/lib/checkout";
import { QuotesHeader } from "@/components/features/quotes/QuotesHeader";
import { IkkatDivider } from "@/components/ui/IkkatDivider";
import { DitherBurst } from "@/components/ui/DitherBurst";
import { Toast } from "@/components/ui/Toast";
import { useCheckoutClock } from "../useCheckoutClock";
import { useCheckoutMobile } from "../useCheckoutMobile";
import { CheckoutFooter } from "../CheckoutFooter";
import { PurchaseSummary } from "../PurchaseSummary";
import { Disclaimer } from "../Disclaimer";
import { SuccessSteps, SuccessTimeline, type SuccessStep, type SuccessTimelineItem } from "../SuccessTimeline";
import { SuccessSkeleton } from "../SuccessSkeleton";
import { RmCard, Suggestions } from "../SuccessMore";
import type { NetraBotHandle } from "@/components/ui/NetraBot";
import { useProduct } from "@/lib/use-product";
import { SuccessBadge, type PaymentStatus } from "../SuccessBadge";
import { PaymentNote } from "../PaymentNote";
import { RiskHeldModal } from "../RiskHeldModal";
import { readOrder, type PaidOrder } from "../order";
import styles from "./SuccessView.module.css";
import { Button } from "@/components/ui/Button";
import { EASE_OUT as EASE, EASE_SMOOTH } from "@/lib/motion";
import { useAtMost } from "@/lib/media";

export interface SuccessViewProps {
  content: CheckoutContent;
  quotesHref: string;
  /** Used when the page opens without a chosen quote (direct URL). */
  fallbackQuote: QuoteCardData;
}

/** How long the skeleton holds before the page draws in. */
const LOAD_MS = 1800;

/** Fill `{token}`s; each filled value is highlighted (a <mark>, or <u> for links). */
function fill(template: string, vars: Record<string, string>, links: string[] = []): ReactNode {
  return template.split(/\{(\w+)\}/).map((part, i) => {
    if (i % 2 === 0) return <Fragment key={i}>{part}</Fragment>;
    const v = vars[part] ?? "";
    return links.includes(part) ? <u key={i}>{v}</u> : <mark key={i}>{v}</mark>;
  });
}

/** Every date on the page reads DD/MM/YYYY. */
const ddmmyyyy = (d: Date) => d.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" });
/** `days` working days (Mon to Fri) after `from`, which is day 0. */
function addWorkingDays(from: Date, days: number): Date {
  const d = new Date(from);
  for (let left = days; left > 0; ) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0 && d.getDay() !== 6) left--;
  }
  return d;
}

/** Retry Payment's refresh mark: 14, the label's size (house rule). */
function RefreshIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden>
      <path d="M13 8a5 5 0 1 1-1.46-3.54M13 2.5v3h-3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Seconds as m:ss ("1:42"). */
const mss = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;

/** The badge's demo toggle: paid, then pending, then failed, then paid. */
const NEXT_STATUS: Record<PaymentStatus, PaymentStatus> = { success: "pending", pending: "failure", failure: "success" };

/** The paid amount, counting up from zero once the summary has landed. */
function CountUp({ to, delay }: { to: number; delay: number }) {
  const reduced = useReducedMotion();
  const [n, setN] = useState(reduced ? to : 0);
  useEffect(() => {
    if (reduced) return;
    const c = animate(0, to, { duration: 1.1, delay, ease: EASE_SMOOTH, onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [to, delay, reduced]);
  return <>{formatInr(n)}</>;
}

/**
 * SuccessView — Checkout (Success), Figma 670:51168: the end of the journey,
 * after Pay on Review. A skeleton of the page holds for a beat, then it draws
 * in: the journey's pills, the headline (by first name) and policy stats, the
 * green badge popping with a burst, then what comes next row by row, then the
 * ikkat rule and BimaNetra Suggests; the paid Purchase Summary slides in
 * beside it with its amount counting up, over the RM card. Stacked (phones),
 * the summary and RM card sit between the greeting card and what comes next.
 * The copy follows the paid quote (Gold, immediate, or confirmed by an
 * expert) and the flow's case.
 * Usage: <SuccessView content={checkout} quotesHref="…" fallbackQuote={q} />
 */
export function SuccessView(props: SuccessViewProps) {
  const { hydrated } = useQuoteFlow();
  return hydrated ? <SuccessScreen {...props} /> : null;
}

function SuccessScreen({ content, quotesHref, fallbackQuote }: SuccessViewProps) {
  const reduced = useReducedMotion();
  const mobile = useCheckoutMobile();
  // Phones: the badge drops to 56, so its burst shrinks with it.
  const small = useAtMost("mobile");
  const s = content.success;
  const { result, selectedQuote, checkout } = useQuoteFlow();
  const quote = selectedQuote ?? fallbackQuote;
  // As D&O's checkout ran it (E as C, F as D).
  const caseId = mirrorCase(result?.caseId ?? "C");
  const flow = result?.values ?? content.fallbackValues;
  const name = checkout.fullName || flow.fullName || content.fallbackValues.fullName;
  const email = checkout.email || flow.email || content.fallbackValues.email;
  const clock = useCheckoutClock();
  const notify = useDemoNotice();
  const [order] = useState<PaidOrder>(() => readOrder());
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(false);
  const router = useRouter();
  // The payment's status: paid on every load (a reload resets it); the badge
  // cycles it, for the demo, through pending and failed.
  const [status, setStatus] = useState<PaymentStatus>("success");
  const isPaid = status === "success";
  // Pending: Retry Payment opens once its countdown ends.
  const [retryLeft, setRetryLeft] = useState(0);
  const cycleStatus = () => {
    const next = NEXT_STATUS[status];
    setStatus(next);
    setRetryLeft(next === "pending" ? s.pending.retrySeconds : 0);
    if (next !== "success") setRiskHeld(false);
  };
  useEffect(() => {
    if (status !== "pending" || retryLeft <= 0) return;
    const id = window.setTimeout(() => setRetryLeft((n) => n - 1), 1000);
    return () => window.clearTimeout(id);
  }, [status, retryLeft]);

  useEffect(() => {
    const id = window.setTimeout(() => setLoading(false), LOAD_MS);
    return () => window.clearTimeout(id);
  }, []);
  // The Risk Held Letter opens a beat after the page has fully drawn in;
  // either action confirms and closes it, and the × closes it as is.
  const [riskHeld, setRiskHeld] = useState(false);
  const [notice, setNotice] = useState<{ title: string; description: string } | null>(null);
  // Only once paid (a pending or failed payment holds no risk), and once a
  // load: cycling the demo back to paid doesn't reopen it.
  const riskHeldShown = useRef(false);
  useEffect(() => {
    if (loading || !isPaid || riskHeldShown.current) return;
    const id = window.setTimeout(() => {
      riskHeldShown.current = true;
      setRiskHeld(true);
    }, s.riskHeld.delayMs);
    return () => window.clearTimeout(id);
  }, [loading, isPaid, s.riskHeld.delayMs]);
  const closeNotice = useCallback(() => setNotice(null), []);
  const phone = checkout.phone || flow.phone || content.fallbackValues.phone;
  const finishRiskHeld = (t: { title: string; description: string }) => {
    setRiskHeld(false);
    setNotice({ title: t.title, description: t.description.replace("{email}", email).replace("{phone}", phone) });
  };
  // Pay stops the checkout clock; a direct visit stops it here.
  const { stop } = clock;
  useEffect(() => stop(), [stop]);

  const paidAt = new Date(order.paidAt);
  const ends = new Date(paidAt);
  ends.setFullYear(ends.getFullYear() + 1);
  ends.setDate(ends.getDate() - 1);
  const issueDate = ddmmyyyy(addWorkingDays(paidAt, s.upNext.issueWorkingDays));
  const final = splitPrice(quote.price ?? "", content.summary.gstRate, content.summary.priceIncludesGst).total;
  const count = (quote.coverages ?? quote.policy?.top ?? []).length;
  // A scored quote counts its key coverages and exclusions (as on the quote
  // cards); otherwise its top coverages.
  const fit = quote.riskFit;
  const countLabel = fit
    ? s.keyLinesLabel.replace("{count}", String(fit.met))
    : (quote.gold ? s.personalizedLabel : s.coveragesLabel).replace("{count}", String(count));
  const coverageItems = fit
    ? fit.lines.map((l) => ({ label: l.title, kind: l.kind, met: l.met }))
    : (quote.coverages ?? quote.policy?.top ?? []);
  const sign = () => {
    setToast(false);
    requestAnimationFrame(() => setToast(true));
  };
  // The Suggests bot also eggs on the page's actions: a nod for the mandate
  // and a curious look at whatever a chevron is about to reveal.
  // No Netra on the product (features.netra off): no bot, so these are no-ops.
  const bot = useRef<NetraBotHandle>(null);
  const { features } = useProduct();
  const cheerSign = () => bot.current?.react("nodYes");
  const peekDetails = () => bot.current?.react("curiousPeek");
  // Opening a fold earns a soft smile; closing one, a glance as it's tucked away.
  const folded = (open: boolean) => bot.current?.react(open ? "softSmile" : "tuckAway");

  // The broker mandate was given at checkout: nothing left to sign; the next
  // action is the Risk Held Letter.
  // WC has no Verification step, so no tick: its mandate is signed after paying.
  const signed = !content.paths && !!content.steps.verification.mandate?.cases.includes(caseId);
  // Issued on payment (WC): no mandate, no next action, the journey done.
  const issued = !!s.policyOnPayment;
  const downloadRiskHeld = () => finishRiskHeld(s.riskHeld.downloadToast);
  // The journey's pills (692:58157): done up to checkout, then where it is now.
  // Not paid (pending or failed): still at Checkout, Policy Issuance ahead.
  const steps: SuccessStep[] = isPaid
    ? [
        { label: s.stepLabels[0], state: "done" },
        { label: s.stepLabels[1], state: "done" },
        { label: s.stepLabels[2], state: "done" },
        ...(signed || issued ? [] : [{ label: s.stepLabels[3], state: "active" as const }]),
        { label: s.stepLabels[4], state: issued ? "done" : signed ? "active" : "pending" },
      ]
    : [
        { label: s.stepLabels[0], state: "done" },
        { label: s.stepLabels[1], state: "done" },
        { label: s.stepLabels[2], state: "active" },
        { label: s.stepLabels[4], state: "pending" },
      ];
  const speakToExpert = () => notify("contactSupport");
  // What comes next: the action now, then the policy copy once issued.
  // Pending: nothing yet. Failed: one action, an expert.
  const paidNext: SuccessTimelineItem[] = [
    signed
      ? { label: s.next.now, state: "active", title: s.riskHeldStep.title, body: s.riskHeldStep.body, action: { label: s.riskHeldLabel, onClick: downloadRiskHeld, onHover: cheerSign, download: true } }
      : { label: s.next.now, state: "active", title: s.mandate.title, body: fill(s.mandate.body ?? "", { mandate: s.mandate.link }, ["mandate"]), action: { label: s.signLabel, onClick: sign, onHover: cheerSign } },
    // Issued on payment (WC): nothing to wait for.
    ...(s.policyOnPayment
      ? []
      : [
          {
            label: s.next.after.replace("{days}", String(s.upNext.issueWorkingDays)),
            state: "pending" as const,
            title: s.issuance.title,
            body: s.issuance.body?.replace("{issueDate}", issueDate),
            action: { label: s.viewPolicyLabel, pendingTip: s.viewPolicyPendingTip },
          },
        ]),
  ];
  const next: SuccessTimelineItem[] =
    status === "success"
      ? issued
        ? []
        : paidNext
      : status === "failure"
        ? [{ label: s.next.now, state: "active", title: s.failure.expert.title, body: s.failure.expert.body, action: { label: s.failure.expert.label, onClick: speakToExpert } }]
        : [];
  // Retry Payment: back to checkout's last step, the details kept.
  const retryPayment = () => router.push(quotesHref.replace(/\/quotes$/, "/checkout/review"));
  // The page's lead action (header, mobile footer): with nothing left to
  // sign (A), it's the BimaKendra dashboard.
  // Pending, it's Retry Payment in the greeting card (after its countdown).
  // Failed, the header's own Speak to an Expert is the action.
  const lead: { label: string; onClick: () => void; disabled?: boolean } =
    status === "pending"
      ? retryLeft > 0
        ? { label: s.pending.retryInLabel.replace("{time}", mss(retryLeft)), onClick: () => {}, disabled: true }
        : { label: s.pending.retryLabel, onClick: retryPayment }
      : signed || issued
        ? { label: s.dashboardLabel, onClick: () => notify("dashboard") }
        : { label: s.signLabel, onClick: sign };
  // WC: the same holder as checkout's summary (company, trade name, or a
  // sole proprietor's own name).
  const holderKey = content.paths ? wcHolderKey(wcPathOf((k) => checkout[k] ?? "")) : "companyName";
  const company =
    holderKey === "fullName" ? name : checkout[holderKey] || result?.companyName || content.fallbackCompanyName;
  // "Amit, Your Policy Booking is Confirmed!": the buyer by first name.
  const shown = isPaid ? null : s[status];
  const headline = (shown?.headline ?? s.headline).replace("{name}", name.trim().split(/\s+/)[0] ?? "");
  const badgeAlt = shown?.badgeAlt ?? s.badgeAlt;
  // The premium is in the Purchase Summary, so three stats.
  const stats = [
    { label: s.stats.startLabel, value: ddmmyyyy(paidAt) },
    { label: s.stats.endLabel, value: ddmmyyyy(ends) },
    { label: s.stats.periodLabel, value: s.stats.periodValue },
  ];
  const rise = (d: number) =>
    reduced ? {} : { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.55, delay: d, ease: EASE } };
  // The paid summary over the RM card: beside the journey on wide screens
  // (sliding in from the right), under the greeting card when stacked.
  const summary = (
    <motion.div
      className={styles.summary}
      initial={reduced ? false : mobile ? { opacity: 0, y: 10 } : { opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{ duration: 0.7, delay: 0.2, ease: EASE }}
    >
      <PurchaseSummary
        content={content.summary}
        quote={quote}
        company={company}
        beam={false}
        coverages={coverageItems.length ? { label: countLabel, items: coverageItems } : undefined}
        paid={{
          label: (shown?.paidLabel ?? s.paidLabel).replace("{date}", ddmmyyyy(paidAt)),
          amount: <CountUp to={final} delay={0.7} />,
          // Download Invoice is hidden for now (pass `invoice` to bring it back).
          onToggleHover: peekDetails,
          onToggle: folded,
        }}
        // Not paid: a note on the payment in place of the RM card.
        below={shown ? <PaymentNote key={status} note={shown.note} /> : <RmCard rm={s.rm} delay={0.9} />}
      />
    </motion.div>
  );

  return (
    <div className={styles.page} data-status={status}>
      <QuotesHeader
        content={{ logoSrc: content.header.logoSrc, logoAlt: content.header.logoAlt, ctaLabel: content.header.supportLabel }}
        logoHref={quotesHref}
        variant="outline"
        onCta={() => notify("contactSupport")}
        // Mobile: Sign Mandate Letter moves to a footer (735:36146).
        // Not paid: Retry Payment sits in the greeting card (pending) and the
        // header's own Speak to an Expert is the action (failed), so no lead.
        leadCta={mobile || !isPaid ? undefined : { ...lead, onHover: cheerSign }}
        icon={<span className={styles.headset} style={{ "--icon": `url(${content.header.supportIconSrc})` } as CSSProperties} aria-hidden />}
      />

      <div className={styles.body}>
        <AnimatePresence mode="wait" initial={false}>
          {loading ? (
            <motion.div key="skeleton" exit={{ opacity: 0, transition: { duration: 0.25 } }}>
              <SuccessSkeleton label={s.loadingLabel} signed={signed} />
            </motion.div>
          ) : (
            <motion.div key="content" className={styles.content} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
              <div className={styles.fold}>
                <main className={styles.main}>
                  {/* The journey so far, as a row of pills (692:58157). */}
                  <SuccessSteps steps={steps} delay={0.1} />
                  {/* Greeting card (692:58159): the badge, the headline, the policy
                      stats and Up Next, under a slow green border beam. */}
                  <motion.div className={styles.helloBeam} {...rise(0)}>
                    <span className={styles.beamGlow} aria-hidden>
                      <span className={styles.beamSpin} />
                    </span>
                    {/* Figma 692:58159: the headline, the stats and Up Next beside
                        the badge (stacked on phones, the badge first). */}
                    <div className={styles.hello}>
                      <div className={styles.helloTop}>
                        <div className={styles.helloText}>
                          <motion.h1 className={styles.headline} {...rise(0.05)}>
                            {headline}
                          </motion.h1>
                          <dl className={styles.stats} data-muted={isPaid ? undefined : true}>
                            {stats.map((st, i) => (
                              <motion.div key={st.label} className={styles.stat} {...rise(0.1 + i * 0.06)}>
                                <dt>{st.label}</dt>
                                <dd>{st.value}</dd>
                              </motion.div>
                            ))}
                          </dl>
                          {/* Pending: Retry Payment, under the stats as in the old
                              design, its countdown first. */}
                          {status === "pending" && (
                            <motion.div {...rise(0.2)}>
                              <button type="button" className={styles.retry} disabled={lead.disabled} onClick={lead.onClick} aria-live="polite">
                                {lead.label}
                                <RefreshIcon />
                              </button>
                            </motion.div>
                          )}
                          {/* Up Next (838:24646), under the stats once the mandate is
                              given. */}
                          {signed && isPaid && (
                            <motion.div className={styles.upNextText} {...rise(0.3)}>
                              <p className={styles.upNextBody}>
                                <strong className={styles.upNextLead}>{s.upNext.lead}</strong>{" "}
                                {s.upNext.body.replace("{issueDate}", issueDate).split(/(\{riskHeld\}|\{dashboard\})/).map((part, i) =>
                                  part === "{riskHeld}" ? (
                                    <button key={i} type="button" className={styles.upNextLink} onClick={() => setRiskHeld(true)}>
                                      {s.upNext.riskHeld}
                                    </button>
                                  ) : part === "{dashboard}" ? (
                                    <button key={i} type="button" className={styles.upNextLink} onClick={() => notify("dashboard")}>
                                      {s.upNext.dashboard}
                                    </button>
                                  ) : (
                                    part
                                  ),
                                )}
                              </p>
                            </motion.div>
                          )}
                        </div>
                        {/* Keyed by status: back to paid pops the seal and its burst again.
                            Pending and failed are contingency states: the seal is just
                            there, no pop and no burst. */}
                        <div className={styles.badgeWrap} key={status}>
                          {/* The badge is the demo's status toggle: paid, pending, failed. */}
                          <motion.button
                            type="button"
                            className={styles.badge}
                            onClick={cycleStatus}
                            title={s.statusToggleLabel}
                            initial={reduced || !isPaid ? false : { scale: 0.3, rotate: -40, opacity: 0 }}
                            animate={{ scale: 1, rotate: 0, opacity: 1 }}
                            transition={{ type: "spring", stiffness: 260, damping: 14, delay: isPaid ? 0.2 : 0 }}
                          >
                            <SuccessBadge label={badgeAlt} status={status} />
                          </motion.button>
                          {/* The Gold Quote's dithered shockwave and glitter, in green. */}
                          {isPaid && <DitherBurst radius={small ? 84 : 120} delay={0.3} duration={1.1} edgeToken="--color-success" coreToken="--color-success-border" />}
                        </div>
                      </div>
                    </div>
                    <span className={styles.beamRing} aria-hidden>
                      <span className={styles.beamSpin} />
                    </span>
                  </motion.div>

                  {/* Stacked (phones): the summary and RM card come next. */}
                  {mobile && summary}

                  {/* What comes next (692:58157): the action now, then the policy copy. */}
                  {/* Pending has no next action: no timeline (not even an empty one). */}
                  {status !== "pending" && next.length > 0 && <SuccessTimeline items={next} delay={0.5} />}

                  {!s.hideNextUp && (
                    <motion.div className={styles.next} {...rise(1.25)}>
                      <p className={styles.nextText}>{s.nextUp}</p>
                      <Button arrow onClick={sign}>
                        {s.signLabel}
                      </Button>
                    </motion.div>
                  )}

                </main>
                {/* Right column once paid (Figma 670:51168): the summary (no beam),
                    and the Relationship Manager as its own card under it. */}
                {!mobile && <aside className={styles.side}>{summary}</aside>}
              </div>

              {/* Under both columns, full width like the disclaimer: the ikkat rule,
                  then BimaNetra Suggests (once paid: no upsell on a payment in doubt). */}
              {isPaid && (
              <div className={styles.more}>
                <motion.div
                  className={styles.rule}
                  initial={reduced ? false : { clipPath: "inset(0 100% 0 0)" }}
                  animate={{ clipPath: "inset(0 0% 0 0)" }}
                  transition={{ duration: 0.9, delay: 1.1, ease: EASE }}
                >
                  <IkkatDivider height={4} unit={22} />
                </motion.div>

                <Suggestions suggestions={s.suggestions} delay={1.2} botRef={bot} showBot={features.netra} />
              </div>
              )}

              <motion.div {...rise(1.7)}>
                <Disclaimer defaultOpen title={content.disclaimer.title} toggleLabel={content.disclaimer.toggleLabel} paragraphs={[isPaid ? content.disclaimer.contextual.success : content.disclaimer.contextual.checkout, ...content.disclaimer.paragraphs]} />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Not paid, the actions are already on the page (Retry Payment in the
          card, Speak to an Expert in the header): no footer. */}
      {mobile && isPaid && <CheckoutFooter cta={{ label: lead.label, onClick: lead.onClick, enabled: true }} />}

      <RiskHeldModal
        open={riskHeld}
        content={s.riskHeld}
        company={company}
        onDownload={() => finishRiskHeld(s.riskHeld.downloadToast)}
        onWhatsApp={() => finishRiskHeld(s.riskHeld.whatsappToast)}
        onClose={() => setRiskHeld(false)}
      />
      <Toast open={!!notice} tone="success" title={notice?.title ?? ""} description={notice?.description} onClose={closeNotice} />
      <Toast open={toast} title={s.mandateToast.title} description={s.mandateToast.description.replace("{email}", email)} onClose={() => setToast(false)} />
    </div>
  );
}
