"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { completionsFor } from "@/lib/completions";
import { useRouter } from "next/navigation";
import type { CheckoutContent, CheckoutStepId, WcFormStep } from "@/types/checkout";
import type { QuoteCardData } from "@/types/quotesPage";
import { AgentProgress } from "@/components/ui/AgentProgress";
import { QuotesHeader } from "@/components/features/quotes/QuotesHeader";
import { useQuoteFlow } from "@/lib/quote-flow";
import { wcHolderKey } from "@/lib/wc-checkout";
import { useProduct } from "@/lib/use-product";
import { useDemoNotice } from "@/lib/demo-notice";
import { MANDATE_KEY, useCheckout } from "../useCheckout";
import { MandateLetterModal } from "../MandateLetterModal";
import { useCheckoutClock } from "../useCheckoutClock";
import { useCheckoutMobile } from "../useCheckoutMobile";
import { CheckoutStepper } from "../CheckoutStepper";
import { FormCard } from "../FormCard";
import { StepForm } from "../StepForm";
import { ReviewStep } from "../ReviewStep";
import { WcStepForm } from "../WcStepForm";
import { StepConsent, StepCta } from "../StepActions";
import { CheckoutEditDrawer } from "../CheckoutEditDrawer";
import { PurchaseSummary } from "../PurchaseSummary";
import { CheckoutFooter } from "../CheckoutFooter";
import { Disclaimer } from "../Disclaimer";
import { CheckoutSkeleton, type CheckoutSkeletonForm } from "../CheckoutSkeleton";
import { readLastCheckout, writeLastCheckout } from "../lastStep";
import { writeOrder } from "../order";
import { formatInr, splitPrice } from "@/lib/checkout";
import { onEnterSubmit } from "@/lib/enter-submit";
import { BackButton } from "@/components/ui/BackButton";
import styles from "./CheckoutView.module.css";

export interface CheckoutViewProps {
  step: CheckoutStepId;
  steps: CheckoutStepId[];
  basePath: string;
  quotesHref: string;
  content: CheckoutContent;
  /** Used when checkout opens without a chosen quote (reload / direct URL). */
  fallbackQuote: QuoteCardData;
}

/**
 * CheckoutView — one checkout step (Figma 638:16876 Billing; Verification:
 * 638:22763 KYC over 638:20126 / 638:18865 Company; 638:21971 Review). The
 * Quotes page's megamenu bar (logo + Contact Support) spans the top. Below it,
 * the conventional checkout split: left (scrolls), the task — back chip, the
 * serif "Checkout" title with the stepper on the same row, the step's form, then an ikkat rule
 * over the consent (when the step needs one) and the CTA, and the disclaimer.
 * Right (515, fixed), the reference: a lavender panel with the "Preparing
 * Checkout" Agent Progress (it runs from the first step until the final CTA)
 * over the Purchase Summary, and a kolam trailing below.
 * Steps with guessed details (Case B) need the verification ticked before
 * Save & Continue; Review's final CTA ("Pay ₹X" / "Request Quote") needs its
 * disclaimer ticked; Pay opens the success page.
 * Verification puts KYC and Company on one step: uploading the GST
 * certificate or PAN card "reads" it (a beat of "Reading your document…"),
 * then fills in the numbers and the company details, in green.
 * Usage: <CheckoutView step="verification" steps={…} basePath="…" quotesHref="…" content={c} fallbackQuote={q} />
 */
/** How long a document "reads" before its details fill in. */
const READ_MS = 1200;
/** How long the skeleton holds when checkout starts, before the page draws in. */
const LOAD_MS = 1200;
/** A step that mounts this soon after another one left is a step-to-step hop. */
const HOP_MS = 1000;

/* Checkout steps are separate routes, so each hop remounts the screen. These
   module-level notes (they live for the whole client session) tell a hop from
   a fresh start: on a hop the previous step is still mounted while the next
   one renders (or has only just left), so the skeleton is skipped. It shows
   only when checkout starts: from the quotes page, or a cold open / reload. */
let mountedSteps = 0;
let leftAt = 0;
const isStepHop = () => mountedSteps > 0 || Date.now() - leftAt < HOP_MS;

export function CheckoutView(props: CheckoutViewProps) {
  // Wait for the saved flow (a reload restores it before the first paint), so
  // the fields seed from the customer's details, not the demo fallback.
  const { hydrated } = useQuoteFlow();
  return hydrated ? <CheckoutScreen {...props} /> : null;
}

function CheckoutScreen({ step, steps, basePath, quotesHref, content, fallbackQuote }: CheckoutViewProps) {
  const router = useRouter();
  const co = useCheckout(content, fallbackQuote);
  const clock = useCheckoutClock();
  const notify = useDemoNotice();
  const { features } = useProduct();
  const [consent, setConsent] = useState(false);
  const [letterOpen, setLetterOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  // A document being "read" (OCR): the fields it fills show a reading
  // placeholder for a beat, then fill in green.
  const [reading, setReading] = useState<string | null>(null);
  const readTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(readTimer.current), []);
  // The step we arrived from, so the stepper animates the hand-off.
  const [from] = useState(() => readLastCheckout());
  const mobile = useCheckoutMobile();
  // Starting checkout: a skeleton of the page holds for a beat, then the
  // page draws in. Moving between steps goes straight to the page.
  const [loading, setLoading] = useState(() => !isStepHop());
  useEffect(() => {
    mountedSteps++;
    return () => {
      mountedSteps--;
      leftAt = Date.now();
    };
  }, []);
  useEffect(() => {
    if (!loading) return;
    const id = window.setTimeout(() => setLoading(false), LOAD_MS);
    return () => window.clearTimeout(id);
  }, [loading]);

  const i = steps.indexOf(step);
  // Workmen's Compensation: its own steps on the buy popup's path.
  const wc = content.paths;
  const wcForms = (wc?.steps.filter((s) => s !== "review") ?? []) as WcFormStep[];
  const wcView = wc && step !== "review" ? co.wcStep(step as WcFormStep) : null;
  const chrome = wcView ? wcView.chrome : step === "review" ? content.steps.review : content.steps[step as "billing" | "verification"];
  const stepperLabels: Partial<Record<CheckoutStepId, string>> = wc?.stepperLabels ?? content.stepperLabels;
  useEffect(() => {
    writeLastCheckout({ step });
  }, [step]);
  const { kyc, company } = content.steps;
  const mandate = content.steps.verification.mandate;
  const hrefFor = (s: CheckoutStepId) => `${basePath}/${s}`;

  const formStep = step === "review" ? null : step;
  // The current step's bar follows what's done (fields, uploads, the
  // verification; on Review the three sections and the consent), from 8% to
  // 95%. The last stretch fills, green, on Save & Continue.
  const progress =
    step === "review"
      ? {
          done: (wc ? wcForms : (["billing", "verification"] as const)).filter((s) => co.isComplete(s)).length + (consent ? 1 : 0),
          total: (wc ? wcForms.length : 2) + 1,
        }
      : co.progressOf(step);
  const barPercent = Math.round(8 + (progress.total ? progress.done / progress.total : 1) * 87);
  // Review: the details check (caution). Verification: the broker mandate
  // (info), kept with the checkout so it stays ticked on return.
  const mandated = !!co.get(MANDATE_KEY);
  const stepConsent =
    step === "review"
      ? { text: content.steps.review.consentText, checked: consent, onToggle: () => setConsent((c) => !c), tone: "review" as const }
      : step === "verification" && mandate?.cases.includes(co.caseId)
        ? { text: mandate.consentText, checked: mandated, onToggle: () => co.set({ [MANDATE_KEY]: mandated ? "" : "1" }), tone: "info" as const, link: { label: mandate.viewLabel, onClick: () => setLetterOpen(true) } }
        : undefined;

  const cta =
    step === "review"
      ? {
          // Mobile: the footer shows the price beside it, so just "Pay Now".
          label: co.quote.price
            ? mobile
              ? content.steps.review.payNowLabel
              : content.steps.review.payLabel.replace(
                  "{price}",
                  // Premium + GST on top (WC): pay the total, not the card price.
                  content.summary.priceIncludesGst === false
                    ? formatInr(splitPrice(co.quote.price, content.summary.gstRate, false).total)
                    : co.quote.price,
                )
            : content.steps.review.requestLabel,
          enabled: consent,
          blockedTip: content.ctaBlocked.consent,
          // The journey's final CTA: BimaNetra's orange (secondary 500), on a
          // product with Netra; without it (features.netra off), the plain primary.
          tone: features.netra ? ("secondary" as const) : ("primary" as const),
          // Pay ends the journey: the clock stops, the order is written and
          // the success page takes over.
          onClick: () => {
            clock.stop();
            writeOrder();
            router.push(`${basePath}/success`);
          },
        }
      : {
          label: content.saveLabel,
          enabled: co.isComplete(formStep!),
          blockedTip: stepConsent && !stepConsent.checked && co.progressOf(formStep!).done === co.progressOf(formStep!).total - 1 ? content.ctaBlocked.consent : content.ctaBlocked.fields,
          onClick: () => router.push(hrefFor(steps[i + 1])),
        };

  // Live value of a Company field by key (seed or edit), for the pincode autofill.
  const live = (key: string) => {
    if (wc) return co.current(key);
    const f = co.fieldsFor("company").find((x) => x.key === key);
    return f ? co.valueOf(f) : co.get(key);
  };

  // Billing's (locked) company name: who the policy is for, in the summary.
  // WC: the company or trade name, or a sole proprietor's own name.
  const wcPrimary = wc ? (co.wcStep("primary")?.fields ?? []) : [];
  const nameField = wc
    ? wcPrimary.find((f) => f.key === wcHolderKey(co.path ?? "company"))
    : co.fieldsFor("billing").find((f) => f.key === "companyName");
  const companyName = nameField ? co.valueOf(nameField) : "";

  type Field = Parameters<typeof co.statusOf>[0];
  const isReading = (f: Field) => !!reading && co.ocrKeys.includes(f.key);
  const model = {
    value: (f: Field) => (isReading(f) ? "" : co.valueOf(f)),
    status: (f: Field) => (isReading(f) ? "loading" : co.statusOf(f)),
    error: (f: Field) => (isReading(f) ? null : co.errorOf(f)),
    file: co.get,
    fetched: co.isFetched,
    note: (f: Field) => {
      const source = !isReading(f) && co.readFrom(f);
      return source ? kyc.ocrNotes[source] : undefined;
    },
    show: (f: Field) => (isReading(f) ? { ...f, placeholder: kyc.readingLabel } : f),
    onChange: (key: string, v: string) => {
      co.set(co.patchFor(key, v, live));
      // A new document (not the MCA's own copy): read it for a beat.
      if (kyc.uploads.some((u) => u.key === key) && v && !co.isFetched(key, v)) {
        setReading(key);
        window.clearTimeout(readTimer.current);
        readTimer.current = window.setTimeout(() => setReading(null), READ_MS);
      }
    },
    completions: (f: Parameters<typeof co.errorOf>[0]) =>
      completionsFor(f.key, { pincode: live("pincode"), place: live("place"), emailDomain: co.companyDomain }),
  };

  // The skeleton's form, shaped like the step's (same fields, uploads, cells).
  const wcSections = wcForms.map((s) => {
    const v = co.wcStep(s)!;
    return { id: s, title: v.chrome.reviewTitle, fields: v.fields, uploads: v.uploads, locked: s === "primary" };
  });
  const skeletonForm: CheckoutSkeletonForm = wc
    ? step === "review"
      ? { step: "review", sections: wcSections.map((s) => [...s.fields.map((f) => f.control === "textarea"), ...s.uploads.map(() => false)]) }
      : { step: "billing", fields: (wcView?.fields.length ?? 0) + (wcView?.uploads.length ?? 0) }
    : step === "review"
      ? {
          step: "review",
          sections: [
            co.fieldsFor("billing").map((f) => f.control === "textarea"),
            [
              ...co.fieldsFor("verification").slice(0, kyc.uploads.length).map((f) => f.control === "textarea"),
              ...kyc.uploads.map(() => false),
              ...co.fieldsFor("verification").slice(kyc.uploads.length).map((f) => f.control === "textarea"),
            ],
          ],
        }
      : step === "verification"
        ? { step: "verification", uploads: kyc.uploads.map((u) => u.label), company: co.fieldsFor("company").map((f) => f.control === "textarea") }
        : { step: "billing", fields: co.fieldsFor("billing").length };

  return (
    <div className={styles.page}>
      {/* Same megamenu bar as the Quotes page, with Contact Support. */}
      <QuotesHeader
        content={{ logoSrc: content.header.logoSrc, logoAlt: content.header.logoAlt, ctaLabel: content.header.supportLabel }}
        logoHref={quotesHref}
        onCta={() => notify("contactSupport")}
        icon={
          // eslint-disable-next-line @next/next/no-img-element
          <img src={content.header.supportIconSrc} alt="" aria-hidden className={styles.supportIcon} />
        }
      />
      {/* Only the body shimmers; the header above stays put. */}
      <AnimatePresence mode="wait" initial={false}>
        {loading ? (
          <motion.div key="skeleton" className={styles.swap} exit={{ opacity: 0, transition: { duration: 0.25 } }}>
            <CheckoutSkeleton
              label={content.loadingLabel}
              form={skeletonForm}
              stepCount={steps.length + 1}
              current={i}
              mobile={mobile}
              otherPerson={chrome.otherPerson !== "hidden"}
              consent={stepConsent?.tone}
              tag={!!co.quote.immediate}
              company={!!companyName}
              price={!!co.quote.price}
            />
          </motion.div>
        ) : (
      <motion.div key="content" className={styles.swap} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
      <div className={styles.body}>
        <div className={styles.formPanel}>
          {/* Enter in a form step saves and continues (not on Review: paying
              stays a deliberate press). */}
          <main className={styles.content} onKeyDown={step === "review" ? undefined : onEnterSubmit(cta.onClick, cta.enabled)}>
            <div className={styles.head}>
              {/* Back goes one step at a time: the previous step, or the
                  quotes from the first. */}
              <BackButton href={i > 0 ? hrefFor(steps[i - 1]) : quotesHref}>
                {i > 0 ? content.backToStepLabel.replace("{step}", stepperLabels[steps[i - 1]] ?? "") : content.backLabel}
              </BackButton>
              {/* Title and stepper share one row (Figma 639:24325), closed by a
                  hairline; they stack on narrower screens. */}
              <div className={styles.titleRow}>
                <h1 className={styles.title}>{content.title}</h1>
                <div className={styles.stepperSlot}>
                  <CheckoutStepper
                    steps={steps}
                    current={step}
                    labels={stepperLabels}
                    ariaLabel={content.stepperAriaLabel}
                    from={from?.step ?? null}
                    barPercent={barPercent}
                    hrefFor={hrefFor}
                    upcomingTip={content.stepperUpcomingTip}
                    final={content.stepperFinal}
                  />
                </div>
              </div>
            </div>

            <FormCard
              banner={chrome.banner}
              bannerIconSrc={content.header.cautionIconSrc}
              sectionTitle={chrome.sectionTitle}
              otherPerson={{ mode: chrome.otherPerson, label: content.otherPersonLabel, checked: co.otherPerson, onChange: co.setOtherPerson }}
            >
              {step === "review" ? (
                <ReviewStep
                  content={content.steps.review}
                  billing={co.fieldsFor("billing")}
                  verification={co.fieldsFor("verification")}
                  uploads={kyc.uploads}
                  valueOf={co.valueOf}
                  fileOf={co.get}
                  onEdit={setEditing}
                  sections={wc ? wcSections : undefined}
                />
              ) : wcView ? (
                <WcStepForm view={wcView} uploadCopy={content.upload} model={model} />
              ) : step === "verification" ? (
                <StepForm
                  step="verification"
                  fields={co.fieldsFor("kyc")}
                  companyFields={co.fieldsFor("company")}
                  companyTitle={company.sectionTitle}
                  uploads={kyc.uploads}
                  uploadCopy={content.upload}
                  model={model}
                />
              ) : (
                <StepForm step="billing" fields={co.fieldsFor("billing")} uploadCopy={content.upload} model={model} />
              )}
            </FormCard>

            <Disclaimer title={content.disclaimer.title} toggleLabel={content.disclaimer.toggleLabel} paragraphs={[content.disclaimer.contextual.checkout, ...content.disclaimer.paragraphs]} />
          </main>
        </div>
        {/* Summary panel (638:17106): the timer, the summary, and a kolam
            trailing below it. On mobile it's the footer instead. */}
        {!mobile && (
        <aside className={styles.summaryPanel}>
          <div className={styles.summaryStack}>
            <AgentProgress
              label={content.preparingLabel}
              elapsedSeconds={clock.seconds}
              running={clock.running}
              // The count still runs (and stops on Pay); it's just not shown.
              hideTime
              className={styles.preparing}
              labelClassName={styles.preparingLabel}
            />
            <PurchaseSummary
              content={content.summary}
              quote={co.quote}
              company={companyName}
              // Web: the step's CTA (and Review's consent) close the summary,
              // on the right. Mobile keeps them in the footer.
              footer={
                <>
                  {stepConsent && <StepConsent consent={stepConsent} variant="summary" />}
                  <StepCta cta={cta} block />
                </>
              }
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={content.header.kolamSrc} alt="" aria-hidden className={styles.kolam} />
          </div>
        </aside>
        )}

      </div>

      {mobile && (
        <CheckoutFooter
          preparing={{ label: content.preparingLabel, seconds: clock.seconds, running: clock.running }}
          labels={{ total: content.footer.totalLabel, show: content.footer.showSummaryLabel, hide: content.footer.hideSummaryLabel }}
          price={co.quote.price ? formatInr(splitPrice(co.quote.price, content.summary.gstRate, content.summary.priceIncludesGst).total) : undefined}
          cta={cta}
          consent={stepConsent}
        >
          <PurchaseSummary content={content.summary} quote={co.quote} compact />
        </CheckoutFooter>
      )}
      </motion.div>
        )}
      </AnimatePresence>

      {mandate && (
        <MandateLetterModal
          open={letterOpen}
          onClose={() => setLetterOpen(false)}
          content={mandate.letter}
          company={companyName}
          logoSrc={content.header.logoSrc}
          logoAlt={content.header.logoAlt}
        />
      )}

      <CheckoutEditDrawer
        section={editing}
        wcStep={wc && editing ? (editing as WcFormStep) : undefined}
        title={editing ? (wc ? (wcSections.find((s) => s.id === editing)?.title ?? "") : content.steps.review.sectionTitles[editing as "verification"]) : ""}
        fields={co.fieldsFor("kyc")}
        companyFields={co.fieldsFor("company")}
        companyTitle={company.sectionTitle}
        uploads={kyc.uploads}
        uploadCopy={content.upload}
        co={co}
        labels={{ save: content.drawer.saveLabel, close: content.drawer.closeLabel }}
        onClose={() => setEditing(null)}
      />

    </div>
  );
}
