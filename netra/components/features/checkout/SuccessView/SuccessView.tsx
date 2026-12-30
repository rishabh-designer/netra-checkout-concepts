"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, animate, motion, useReducedMotion } from "framer-motion";
import { useRouter } from "next/router";
import { SUPPORT_PHONE_LINK } from "@/constant";
import type { CheckoutContent } from "@netra/types/checkout";
import type { QuoteCardData } from "@netra/types/quotesPage";
import { formatInr, productDisplayName } from "@netra/lib/format";
import { PRODUCT_FALLBACK, productLines } from "@netra/lib/live/selected-quote";
import { productUi, showsLimitOfLiability } from "@netra/lib/live/product-ui";
import { limitLine } from "@netra/lib/live/limit";
import { QuotesHeader } from "@netra/components/features/quotes/QuotesHeader";
import { IkkatDivider } from "@netra/components/ui/IkkatDivider";
import { DitherBurst } from "@netra/components/ui/DitherBurst";
import { useCheckoutMobile } from "../useCheckoutMobile";
import { CheckoutFooter } from "../CheckoutFooter";
import { PurchaseSummary } from "../PurchaseSummary";
import { Disclaimer } from "../Disclaimer";
import { SuccessSteps, SuccessTimeline, type SuccessStep, type SuccessTimelineItem } from "../SuccessTimeline";
import { SuccessSkeleton } from "../SuccessSkeleton";
import { RmCard, Suggestions } from "../SuccessMore";
import type { NetraBotHandle } from "@netra/components/ui/NetraBot";
import { SuccessBadge, type PaymentStatus } from "../SuccessBadge";
import { PaymentNote } from "../PaymentNote";
import styles from "./SuccessView.module.css";
import { Button } from "@netra/components/ui/Button";
import { EASE_OUT as EASE, EASE_SMOOTH } from "@netra/lib/motion";
import { useAtMost } from "@netra/lib/media";

/** The paid order, from the payment status API and the selected quote. */
export interface LiveSuccess {
  /** True while the payment is still being confirmed (shows the skeleton). */
  loading: boolean;
  /** Paid (default), pending or failed: pending and failed show their own copy and colours. */
  status?: PaymentStatus;
  /** Failed payments: Speak to an Expert. */
  onExpert?: () => void;
  quote: QuoteCardData | null;
  /** The product bought; its `href` is left out of the suggestions. */
  product?: { name?: string; iconSrc?: string; href?: string };
  company?: string;
  name: string;
  paidAt: Date;
  startDate?: Date;
  endDate?: Date;
  /** e.g. "12 Months"; falls back to the content's period. */
  periodLabel?: string;
  amounts: { premium: number; gst: number; total: number };
  /** The cover amount the backend sends for the policy, e.g. "₹5 Cr". */
  limitOfLiability?: string | null;
  /** Set only while the mandate still needs signing. */
  signHref?: string;
  /** Set once the insurer has shared the Risk Held Letter. */
  onRiskLetter?: () => void;
  /** Set once the policy is issued. */
  onPolicyCopy?: () => void;
  dashboardHref: string;
  /** Overrides the content's relationship manager details. */
  rm?: Partial<CheckoutContent["success"]["rm"]>;
}

export interface SuccessViewProps {
  content: CheckoutContent;
  quotesHref: string;
  live: LiveSuccess;
}

/** Fill `{token}`s; each filled value is highlighted (a <mark>, or <u> for links). */
function fill(template: string, vars: Record<string, string>, links: string[] = []): ReactNode {
  return template.split(/\{(\w+)\}/).map((part, i) => {
    if (i % 2 === 0) return <Fragment key={i}>{part}</Fragment>;
    const v = vars[part] ?? "";
    return links.includes(part) ? <u key={i}>{v}</u> : <mark key={i}>{v}</mark>;
  });
}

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

function CountUp({ to, delay }: { to: number; delay: number }) {
  const reduced = useReducedMotion();
  const [n, setN] = useState(reduced ? to : 0);
  useEffect(() => {
    if (reduced) return;
    // Whole rupees while counting, then the exact amount (paise included).
    const c = animate(0, to, { duration: 1.1, delay, ease: EASE_SMOOTH, onUpdate: (v) => setN(Math.round(v)), onComplete: () => setN(to) });
    return () => c.stop();
  }, [to, delay, reduced]);
  return <>{formatInr(n)}</>;
}

/** Checkout success page. Shows a skeleton until the payment is confirmed. */
export function SuccessView({ content, quotesHref, live }: SuccessViewProps) {
  const reduced = useReducedMotion();
  const mobile = useCheckoutMobile();
  // The badge is smaller on phones, so the burst is too.
  const small = useAtMost("mobile");
  const s = content.success;
  const router = useRouter();
  const quote = live.quote;
  const name = live.name;
  const loading = live.loading || !quote;
  const paidAt = live.paidAt;
  const issueDate = ddmmyyyy(addWorkingDays(paidAt, s.upNext.issueWorkingDays));
  const final = live.amounts.total;
  const count = (quote?.coverages ?? quote?.policy?.top ?? []).length;
  // Scored quotes list key coverages and exclusions (like the quote cards); others list top coverages.
  const fit = quote?.riskFit;
  const countLabel = fit
    ? s.keyLinesLabel.replace("{count}", String(fit.met))
    : s.coveragesLabel.replace("{count}", String(count));
  const coverageItems = fit
    ? fit.lines.map((l) => ({ label: l.title, kind: l.kind, met: l.met }))
    : (quote?.coverages ?? quote?.policy?.top ?? []);
  // The mandate is signed on the dashboard's policy page.
  const sign = () => {
    if (live.signHref) void router.push(live.signHref);
  };
  const toDashboard = () => void router.push(live.dashboardHref);
  // The Suggests bot reacts to actions elsewhere on the page.
  const bot = useRef<NetraBotHandle>(null);
  const cheerSign = () => bot.current?.react("nodYes");
  const peekDetails = () => bot.current?.react("curiousPeek");
  const folded = (open: boolean) => bot.current?.react(open ? "softSmile" : "tuckAway");

  // No signHref means the mandate is already signed; the next action is the Risk Held Letter, where the product
  // has one (not Workmen's Compensation) or the insurer has shared one. Until the product is known, as D&O.
  const signed = !live.signHref;
  const ui = productUi(live.product?.href);
  // The policy copy is in: nothing left to wait for.
  const issued = !!live.onPolicyCopy;
  const riskLetter = !!live.onRiskLetter || (ui.riskLetter && !issued);
  const downloadRiskHeld = live.onRiskLetter;
  // Pending or failed: still at Checkout, with Policy Issuance ahead.
  const status: PaymentStatus = live.status ?? "success";
  const isPaid = status === "success";
  const shown = isPaid ? null : s[status];
  const steps: SuccessStep[] = isPaid
    ? [
        { label: s.stepLabels[0], state: "done" },
        { label: s.stepLabels[1], state: "done" },
        { label: s.stepLabels[2], state: "done" },
        ...(signed ? [] : [{ label: s.stepLabels[3], state: "active" as const }]),
        { label: s.stepLabels[4], state: issued ? "done" : signed ? "active" : "pending" },
      ]
    : [
        { label: s.stepLabels[0], state: "done" },
        { label: s.stepLabels[1], state: "done" },
        { label: s.stepLabels[2], state: "active" },
        { label: s.stepLabels[4], state: "pending" },
      ];
  const riskHeldNow: SuccessTimelineItem[] =
    !signed && live.onRiskLetter
      ? [{ label: s.next.ready ?? s.next.now, state: "active", title: s.riskHeldStep.title, body: s.riskHeldStep.body, action: { label: s.riskHeldLabel, onClick: live.onRiskLetter, download: true } }]
      : [];
  // Now: sign the mandate, then the Risk Held Letter (where the product has one).
  const now: SuccessTimelineItem | null = !signed
    ? { label: s.next.now, state: "active", title: s.mandate.title, body: fill(s.mandate.body ?? "", { mandate: s.mandate.link }, ["mandate"]), action: { label: s.signLabel, onClick: sign, onHover: cheerSign } }
    : riskLetter
      ? {
          label: s.next.now,
          state: "active",
          title: s.riskHeldStep.title,
          body: s.riskHeldStep.body,
          action: downloadRiskHeld
            ? { label: s.riskHeldLabel, onClick: downloadRiskHeld, onHover: cheerSign, download: true }
            : { label: s.riskHeldLabel, pendingTip: s.riskHeldPendingTip, download: true },
        }
      : null;
  const paidNext: SuccessTimelineItem[] = [
    ...(now ? [now] : []),
    {
      label: issued ? (now && s.next.ready) || s.next.now : s.next.after.replace("{days}", String(s.upNext.issueWorkingDays)),
      state: issued ? "active" : "pending",
      title: s.issuance.title,
      body: s.issuance.body?.replace("{issueDate}", issueDate),
      action: live.onPolicyCopy
        ? { label: s.viewPolicyLabel, onClick: live.onPolicyCopy }
        : { label: s.viewPolicyLabel, pendingTip: s.viewPolicyPendingTip },
    },
  ];
  // If the letter is shared before signing, list it right after the mandate step.
  paidNext.splice(1, 0, ...riskHeldNow);
  // Failed: one action, an expert. Pending: nothing to do yet (no timeline).
  const next: SuccessTimelineItem[] = isPaid
    ? paidNext
    : status === "failure"
      ? [{ label: s.next.now, state: "active", title: s.failure.expert.title, body: s.failure.expert.body, ...(live.onExpert ? { action: { label: s.failure.expert.label, onClick: live.onExpert } } : {}) }]
      : [];
  // Main action (header and mobile footer): the dashboard once signed, else sign the mandate.
  const lead = signed ? { label: s.dashboardLabel, onClick: toDashboard } : { label: s.signLabel, onClick: sign };
  const company = live.company ?? "";
  const headline = (shown?.headline ?? s.headline).replace("{name}", name.trim().split(/\s+/)[0] ?? "");
  const badgeAlt = shown?.badgeAlt ?? s.badgeAlt;
  // Show only dates the policy gives; don't work them out from the payment date.
  const pending = s.stats.pendingValue ?? "—";
  const stats = [
    { label: s.stats.startLabel, value: live.startDate ? ddmmyyyy(live.startDate) : pending },
    { label: s.stats.endLabel, value: live.endDate ? ddmmyyyy(live.endDate) : pending },
    { label: s.stats.periodLabel, value: live.periodLabel ?? pending },
  ];
  const rise = (d: number) =>
    reduced ? {} : { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.55, delay: d, ease: EASE } };
  const summaryContent = {
    ...content.summary,
    productIconSrc: live.product?.iconSrc || "",
    productLines: productLines(productDisplayName(live.product?.name), PRODUCT_FALLBACK),
  };
  // Don't suggest the product just bought.
  const bought = live.product?.href;
  const suggestions = bought ? { ...s.suggestions, items: s.suggestions.items.filter((i) => i.href !== bought) } : s.suggestions;
  const summary = quote && (
    <motion.div
      className={styles.summary}
      initial={reduced ? false : mobile ? { opacity: 0, y: 10 } : { opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{ duration: 0.7, delay: 0.2, ease: EASE }}
    >
      <PurchaseSummary
        content={summaryContent}
        quote={quote}
        amounts={live.amounts}
        company={company}
        limit={
          showsLimitOfLiability(live.product?.href)
            ? limitLine([{ value: live.limitOfLiability }, { value: quote.sumInsured }], summaryContent.limitLabel)
            : undefined
        }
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
        below={shown ? <PaymentNote key={status} note={shown.note} /> : <RmCard rm={live.rm ? { ...s.rm, ...live.rm } : s.rm} delay={0.9} />}
      />
    </motion.div>
  );

  return (
    <div className={styles.page} data-status={status}>
      <QuotesHeader
        content={{ logoSrc: content.header.logoSrc, logoAlt: content.header.logoAlt, ctaLabel: content.header.supportLabel }}
        logoHref={quotesHref}
        variant="outline"
        onCta={() => window.location.assign(SUPPORT_PHONE_LINK)}
        // On mobile the main action moves to the footer.
        // Not paid: no lead action (failed has Speak to an Expert in the timeline).
        leadCta={mobile || loading || !isPaid ? undefined : { ...lead, onHover: cheerSign }}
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
                  <SuccessSteps steps={steps} delay={0.1} />
                  <motion.div className={styles.helloBeam} {...rise(0)}>
                    <span className={styles.beamGlow} aria-hidden>
                      <span className={styles.beamSpin} />
                    </span>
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
                          {signed && isPaid && !issued && (
                            <motion.div className={styles.upNextText} {...rise(0.3)}>
                              <p className={styles.upNextBody}>
                                <strong className={styles.upNextLead}>{s.upNext.lead}</strong>{" "}
                                {(riskLetter ? s.upNext.body : s.upNext.bodyNoLetter).replace("{issueDate}", issueDate).split(/(\{riskHeld\}|\{dashboard\})/).map((part, i) =>
                                  part === "{riskHeld}" ? (
                                    !live.onRiskLetter ? (
                                      s.upNext.riskHeld
                                    ) : (
                                      <button key={i} type="button" className={styles.upNextLink} onClick={live.onRiskLetter}>
                                        {s.upNext.riskHeld}
                                      </button>
                                    )
                                  ) : part === "{dashboard}" ? (
                                    <button key={i} type="button" className={styles.upNextLink} onClick={toDashboard}>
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
                        {/* Pending and failed: the seal is just there, no pop and no burst. */}
                        <div className={styles.badgeWrap}>
                          <motion.div
                            className={styles.badge}
                            initial={reduced || !isPaid ? false : { scale: 0.3, rotate: -40, opacity: 0 }}
                            animate={{ scale: 1, rotate: 0, opacity: 1 }}
                            transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.2 }}
                          >
                            <SuccessBadge label={badgeAlt} status={status} />
                          </motion.div>
                          {isPaid && <DitherBurst radius={small ? 84 : 120} delay={0.3} duration={1.1} edgeToken="--color-success" coreToken="--color-success-border" />}
                        </div>
                      </div>
                    </div>
                    <span className={styles.beamRing} aria-hidden>
                      <span className={styles.beamSpin} />
                    </span>
                  </motion.div>

                  {/* On phones the summary sits here instead of the side column. */}
                  {mobile && summary}

                  {next.length > 0 && <SuccessTimeline items={next} delay={0.5} />}

                  {!s.hideNextUp && isPaid && (
                    <motion.div className={styles.next} {...rise(1.25)}>
                      <p className={styles.nextText}>{s.nextUp}</p>
                      <Button arrow onClick={sign}>
                        {s.signLabel}
                      </Button>
                    </motion.div>
                  )}

                </main>
                {!mobile && <aside className={styles.side}>{summary}</aside>}
              </div>

              {/* No upsell on a payment in doubt. */}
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

                <Suggestions suggestions={suggestions} delay={1.2} botRef={bot} showBot={ui.chat} />
              </div>
              )}

              <motion.div {...rise(1.7)}>
                <Disclaimer defaultOpen title={content.disclaimer.title} toggleLabel={content.disclaimer.toggleLabel} paragraphs={content.disclaimer.paragraphs} links={content.disclaimer.links} />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {mobile && !loading && isPaid && <CheckoutFooter cta={{ ...lead, enabled: true }} />}

    </div>
  );
}
