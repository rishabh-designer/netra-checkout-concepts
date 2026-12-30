"use client";

import { useContext, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { CheckoutContent } from "@netra/types/checkout";
import StateContext from "@/StateContext";
import usePurchaseFlowPage from "@/component/PurchaseFlow/usePurchaseFlowPage";
import { SUPPORT_PHONE_LINK } from "@/constant";
import { isValidGST, isValidPAN } from "@/utils/validation";
import { QuotesHeader } from "@netra/components/features/quotes/QuotesHeader";
import { AgentProgress } from "@netra/components/ui/AgentProgress";
import { BackButton } from "@netra/components/ui/BackButton";
import { formatInr, productDisplayName } from "@netra/lib/format";
import { productUiFor, showsLimitOfLiabilityFor } from "@netra/lib/live/product-ui";
import { limitLine } from "@netra/lib/live/limit";
import { PRODUCT_FALLBACK, checkoutAmounts, productLines, quoteCard } from "@netra/lib/live/selected-quote";
import { CheckoutStepper } from "../CheckoutStepper";
import { CheckoutSkeleton, type CheckoutSkeletonForm } from "../CheckoutSkeleton";
import { PurchaseSummary } from "../PurchaseSummary";
import { CheckoutFooter } from "../CheckoutFooter";
import { StepConsent, StepCta, type StepConsentData } from "../StepActions";
import { Disclaimer } from "../Disclaimer";
import { FormCard } from "../FormCard";
import { CheckoutEditDrawer } from "../CheckoutEditDrawer";
import { LiveReviewStep } from "../ReviewStep";
import { BillingStep } from "../LiveSteps/BillingStep";
import { UPLOAD_LABELS, VerificationStep } from "../LiveSteps/VerificationStep";
import { ProjectStep } from "../LiveSteps/ProjectStep";
import { usePurchase, type Any } from "../LiveSteps/purchase";
import { useCheckoutMobile } from "../useCheckoutMobile";
import { useCheckoutClock } from "../useCheckoutClock";
import { standardCheckout } from "@netra/mocks/checkout";
import styles from "./CheckoutLayout.module.css";
import live from "./LiveCheckoutView.module.css";

/** The prototype's steps over the classic ones: Company and KYC are one step, Verification. */
type View = "billing" | "project" | "verification" | "review";

/** How long the skeleton holds when checkout starts (arrival or reload), before the page draws in. */
const LOAD_MS = 1200;

const filled = (v: unknown) => v != null && String(v).trim() !== "";

/**
 * New-design checkout on the classic purchase flow (usePurchaseFlowPage / PurchaseFlowContext):
 * its state, saves, OCR, insurer rules and payment, drawn as the prototype's Billing,
 * Verification and Review.
 */
export function LiveCheckoutView({ content: base }: { content: CheckoutContent }) {
  const flow = usePurchaseFlowPage();
  const { p, S, sole, standard, isGoDigit, isChola } = usePurchase();
  const content = standard ? standardCheckout(base) : base;
  const state = useContext(StateContext) as Any;
  const mobile = useCheckoutMobile();
  const [editing, setEditing] = useState(false);
  // Starting checkout: a skeleton of the page holds for a beat, then the page draws in. Moving
  // between steps doesn't remount this view, so it shows only on arrival or a reload.
  const [entering, setEntering] = useState(true);
  useEffect(() => {
    const id = window.setTimeout(() => setEntering(false), LOAD_MS);
    return () => window.clearTimeout(id);
  }, []);
  const product = state.currentProduct;
  const quote = quoteCard(state.selectedQuote, product);
  const clock = useCheckoutClock(String(flow.quote_uuid ?? ""));

  const viewOf = (step: string): View =>
    step === S.PRIMARY_DETAILS ? "billing" : step === S.PROJECT_DETAILS ? "project" : step === S.REVIEW ? "review" : "verification";
  const keys: string[] = flow.steps.map((s: Any) => s.key);
  const views = [...new Set(keys.map(viewOf))];
  const view = viewOf(flow.currentStep);
  const labels: Record<View, string> = { ...content.stepperLabels, project: "Project" };
  const at = Math.max(0, views.indexOf(view));
  const onReview = view === "review";
  const amounts = checkoutAmounts(state.selectedQuote, p.orderSummaryData, onReview);

  // Verification sits on the classic KYC step. Arriving on Company (where the classic flow loads
  // the saved company details) moves on to KYC; a reload on KYC passes through Company once to load them.
  const loaded = useRef(false);
  useEffect(() => {
    if (flow.currentStep === S.COMPANY_DETAILS) {
      loaded.current = true;
      p.setStep(S.KYC_DETAILS);
    } else if (flow.currentStep === S.KYC_DETAILS && !loaded.current) {
      loaded.current = true;
      if (!p.companyDetails?.id && !p.companyDetails?.address) p.setStep(S.COMPANY_DETAILS);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- on step changes
  }, [flow.currentStep]);

  // The stepper animates from the step just left.
  const previous = useRef<View | null>(null);
  const from = previous.current !== view ? previous.current : null;
  useEffect(() => {
    previous.current = view;
  }, [view]);

  const back = () => {
    if (view !== "verification") return flow.goBack();
    const i = keys.indexOf(S.COMPANY_DETAILS);
    if (i <= 0) return flow.goBack();
    p.clearValidationErrors?.();
    p.setStep(keys[i - 1]);
  };

  // Verification needs Company too: the classic KYC button checks only KYC.
  const blocked = flow.continueButton.disabled || (view === "verification" && p.isContinueDisabledEdit(S.COMPANY_DETAILS));
  const busy = !!flow.continueButton.loading;
  const pay = onReview && amounts.total > 0;
  const cta = {
    label: busy
      ? "Please wait…"
      : onReview
        ? pay
          ? mobile
            ? content.steps.review.payNowLabel
            : content.steps.review.payLabel.replace("{price}", formatInr(amounts.total))
          : flow.continueButton.title
        : flow.continueButton.title === "Update"
          ? "Update"
          : content.saveLabel,
    enabled: !blocked,
    blockedTip: onReview ? content.ctaBlocked.consent : content.ctaBlocked.fields,
    onClick: () => {
      if (blocked) return;
      if (onReview) clock.stop();
      flow.continueButton.onClick();
    },
    // Orange is BimaNetra's: a product without Netra pays on the plain primary.
    tone: (onReview && productUiFor(product).chat ? "secondary" : "primary") as "primary" | "secondary",
  };
  const consent: StepConsentData | undefined = onReview
    ? {
        text: content.steps.review.consentText,
        checked: !!p.isReviewConfirmed,
        onToggle: () => p.setIsReviewConfirmed(!p.isReviewConfirmed),
        tone: "review",
      }
    : undefined;

  // The current step's bar follows what's filled in, from 8% to 95%.
  const c = p.companyDetails ?? {};
  const u = p.alternateContactPerson ? p.alternateContactPersonDetails ?? {} : p.userDetails ?? {};
  const done =
    view === "billing"
      ? [p.userDetails?.company_name, u.user_name ?? u.buyer_name, u.mobile ?? u.buyer_mobile, u.email ?? u.buyer_email].map(filled)
      : view === "verification"
        ? [c.gst_file, isValidGST(c.gst_no ?? ""), isValidPAN(c.pan_no ?? ""), c.pincode?.length === 6, filled(c.place_of_incorporation), filled(c.address), filled(c.incorporation_date)]
        : view === "review"
          ? [!!p.isReviewConfirmed]
          : [!flow.continueButton.disabled];
  const barPercent = Math.round(8 + (done.filter(Boolean).length / done.length) * 87);

  const summary = {
    ...content.summary,
    // Never another product's mark or name.
    productIconSrc: product?.image || "",
    productLines: productLines(productDisplayName(product?.name), PRODUCT_FALLBACK),
  };
  const company = state.currentClient?.companyName || p.userDetails?.company_name;
  // The cover amount, from the chosen quote, for the liability products only; no amount, no line.
  const limit = quote && showsLimitOfLiabilityFor(product) ? limitLine([{ value: quote.sumInsured }], summary.limitLabel) : undefined;
  const chrome = content.steps[view];
  // The skeleton's form, shaped like the step's (same fields, uploads, cells).
  const area = isChola ? [false] : [];
  const skeletonForm: CheckoutSkeletonForm =
    view === "review"
      ? { step: "review", sections: [[false, false, false, false], [...Array(isGoDigit ? 6 : 7).fill(false), ...area, true]] }
      : view === "verification"
        ? {
            step: "verification",
            uploads: isGoDigit ? [UPLOAD_LABELS.gst] : [UPLOAD_LABELS.gst, UPLOAD_LABELS.pan],
            company: standard ? [true, false, false, false, ...area] : [false, false, true, false, ...area],
            trio: standard,
          }
        : { step: "billing", fields: 4 };

  return (
    <div className={styles.page}>
      <QuotesHeader
        content={{ logoSrc: content.header.logoSrc, logoAlt: content.header.logoAlt, ctaLabel: content.header.supportLabel }}
        logoHref="/"
        onCta={() => window.location.assign(SUPPORT_PHONE_LINK)}
        icon={<img src={content.header.supportIconSrc} alt="" aria-hidden className={styles.supportIcon} />}
      />
      {/* Only the body shimmers; the header above stays put. */}
      <AnimatePresence mode="wait" initial={false}>
        {entering ? (
          <motion.div key="skeleton" className={styles.swap} exit={{ opacity: 0, transition: { duration: 0.25 } }}>
            <CheckoutSkeleton
              label={content.loadingLabel}
              form={skeletonForm}
              stepCount={views.length + 1}
              current={at}
              mobile={mobile}
              otherPerson={view === "billing"}
              consent={consent?.tone === "review" ? "review" : undefined}
              tag={!!quote?.immediate}
              company={!!company}
              price={!!quote}
            />
          </motion.div>
        ) : (
      <motion.div key="content" className={styles.swap} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
      <div className={styles.body}>
        <div className={styles.formPanel}>
          <main className={styles.content}>
            <div className={styles.head}>
              <BackButton onClick={back}>{at > 0 ? content.backToStepLabel.replace("{step}", labels[views[at - 1]]) : content.backLabel}</BackButton>
              <div className={styles.titleRow}>
                <h1 className={styles.title}>{content.title}</h1>
                <div className={styles.stepperSlot}>
                  <CheckoutStepper
                    steps={views}
                    current={view}
                    labels={labels}
                    ariaLabel={content.stepperAriaLabel}
                    from={from}
                    barPercent={barPercent}
                    upcomingTip={content.stepperUpcomingTip}
                    final={content.stepperFinal}
                  />
                </div>
              </div>
            </div>

            {chrome ? (
              <FormCard
                banner={chrome.banner}
                bannerIconSrc={content.header.cautionIconSrc}
                sectionTitle={chrome.sectionTitle}
                otherPerson={
                  view === "billing"
                    ? { label: content.otherPersonLabel, checked: !!p.alternateContactPerson, onChange: () => p.handleStep1Change("alternateContactPerson", !p.alternateContactPerson) }
                    : undefined
                }
              >
                {view === "billing" && <BillingStep />}
                {view === "project" && (
                  <>
                    <ProjectStep content={content} />
                    {/* The classic step stays mounted, hidden: it loads the saved worker details and the lists. */}
                    <div hidden>{flow.stepForm}</div>
                  </>
                )}
                {view === "verification" && <VerificationStep content={content} />}
                {view === "review" &&
                  (sole ? (
                    <div data-classic="" className={live.form}>
                      {flow.stepForm}
                    </div>
                  ) : (
                    <>
                      <LiveReviewStep content={content} onEdit={() => setEditing(true)} />
                      {/* The classic Review stays mounted, hidden: it refreshes the details and holds the insurer's payment form. */}
                      <div hidden>{flow.stepForm}</div>
                    </>
                  ))}
              </FormCard>
            ) : (
              <div data-classic="" className={live.form}>
                {flow.stepForm}
              </div>
            )}

            {/* No quote to summarise (e.g. a reload that lost it): the step's button sits under the form. */}
            {!mobile && !quote && (
              <div className={live.orphanCta}>
                {consent && <StepConsent consent={consent} variant="summary" />}
                <StepCta cta={cta} block />
              </div>
            )}

            <Disclaimer title={content.disclaimer.title} toggleLabel={content.disclaimer.toggleLabel} paragraphs={content.disclaimer.paragraphs} links={content.disclaimer.links} />
          </main>
        </div>
        {!mobile && quote && (
          <aside className={styles.summaryPanel}>
            <div className={styles.summaryStack}>
              <AgentProgress
                label={content.preparingLabel}
                elapsedSeconds={clock.seconds}
                running={clock.running}
                hideTime
                className={styles.preparing}
                labelClassName={styles.preparingLabel}
              />
              <PurchaseSummary
                content={summary}
                quote={quote}
                amounts={amounts}
                company={company}
                limit={limit}
                footer={
                  <>
                    {consent && <StepConsent consent={consent} variant="summary" />}
                    <StepCta cta={cta} block />
                  </>
                }
              />
              <img src={content.header.kolamSrc} alt="" aria-hidden className={styles.kolam} />
            </div>
          </aside>
        )}
      </div>

      {mobile && (
        <CheckoutFooter
          preparing={quote ? { label: content.preparingLabel, seconds: clock.seconds, running: clock.running } : undefined}
          labels={{ total: content.footer.totalLabel, show: content.footer.showSummaryLabel, hide: content.footer.hideSummaryLabel }}
          price={quote ? formatInr(amounts.total) : undefined}
          cta={cta}
          consent={consent}
        >
          {quote && <PurchaseSummary content={summary} quote={quote} amounts={amounts} limit={limit} compact />}
        </CheckoutFooter>
      )}
      </motion.div>
        )}
      </AnimatePresence>

      <CheckoutEditDrawer open={editing} content={content} onClose={() => setEditing(false)} />
      {flow.modals}
    </div>
  );
}
