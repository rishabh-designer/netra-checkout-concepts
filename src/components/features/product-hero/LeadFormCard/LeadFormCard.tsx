"use client";

import { NetraBot, type NetraBotHandle } from "@/components/ui/NetraBot";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { withCase } from "@/lib/case-route";
import { useProduct } from "@/lib/use-product";
import type { LeadFormContent, QuoteCaseMatch, QuoteModalContent } from "@/types/productPage";
import type { QuotesPreview } from "@/types/quotesPage";
import { QuotesBackdrop } from "@/components/features/quotes/QuotesBackdrop";
import { dataCase, useQuoteFlow, type FlowCaseId } from "@/lib/quote-flow";
import { useOnboardingFlow } from "@/lib/onboarding-flow";
import { LEAD_FIRST_STEP, leadFlowContent } from "@/lib/lead-flow";
import { cn, formatPhone } from "@/lib/utils";
import { IndicatorBadge } from "@/components/ui/IndicatorBadge";
import { InteractiveInput } from "@/components/ui/InteractiveInput";
import { CtaButton } from "@/components/ui/CtaButton";
import { SideDrawer } from "@/components/ui/SideDrawer";
import { StartModal, type StartChoice } from "../StartModal";
import { CompanyField } from "../CompanyField";
import {
  QuoteModal,
  preloadQuoteModal,
  type QuoteCaseId,
} from "@/components/features/quote-modal/QuoteModal";
import { emitHeroPulse } from "@/lib/heroPulse";
import styles from "./LeadFormCard.module.css";

export interface LeadFormCardProps {
  content: LeadFormContent;
  quoteModal: QuoteModalContent;
  /** Focus landing concept: no price block (it's the page headline) and a
   *  privacy line under the CTA. */
  focus?: { privacyLine: string };
  /** When given, the Quotes page skeleton loads behind the modal's lightbox. */
  quotesPreview?: QuotesPreview;
  /** A row over the promo banner (the Focus hero's product pills). */
  topSlot?: ReactNode;
  /** A row under the CTA (the classic hero's Policy Provided By logos). */
  bottomSlot?: ReactNode;
}

/** Route the typed name to an outcome via the content's alias table (trimmed,
 *  case-insensitive, whitespace-collapsed). A match may swap in a canonical
 *  legal name for the rest of the flow; no match → Case C with the typed name. */
function resolveCase(name: string, matches: QuoteCaseMatch[]): { caseId: QuoteCaseId; displayName: string } {
  const n = name.trim().replace(/\s+/g, " ").toLowerCase();
  const hit = matches.find((m) => m.aliases.includes(n));
  return hit
    ? { caseId: hit.caseId, displayName: hit.canonicalName ?? name.trim() }
    : { caseId: "C", displayName: name.trim() };
}

/**
 * LeadFormCard — pricing headline, the "New | Personalise my quote" banner,
 * the lead fields, animated CTA, and the logo wall. The navbar's logo steps
 * through three onboardings:
 * - lead (the default, Figma 2074:22728): the full name and number, then the
 *   company popup (an existing customer, D, picks or adds a company; a new
 *   name routes to A / B / C), then the onboarding from Business;
 * - company: the legal name, which routes straight to Case A / B / C;
 * - phone: the number, then the start modal (D, or a new company: A / B / C).
 * Workmen's Compensation (no Netra) has no personalisation banner, and its
 * cases are E (every new customer) and F (the existing one).
 * Usage: <LeadFormCard content={leadForm} quoteModal={quoteModal} />
 */
/** What NetraBot does over each What Is BimaNetra? point: searches (looking
 *  up the company), reads (the risk), and nods yes (fills in the form). A
 *  `state` loops while hovered; a `react` plays once. */
const POINT_BOT: ({ state: string } | { react: string })[] = [{ state: "searching" }, { state: "reading" }, { react: "nodYes" }];

export function LeadFormCard({ content, quoteModal, focus, quotesPreview, topSlot, bottomSlot }: LeadFormCardProps) {
  const router = useRouter();
  const product = useProduct();
  const { features, cases } = product;
  // A new customer's case: the product's one (Workmen's Compensation: E),
  // else the typed name's (D&O: A, B or C). The name may still swap in its
  // legal name.
  const routeNew = (name: string): { caseId: FlowCaseId; displayName: string } => {
    const resolved = resolveCase(name, quoteModal.caseMatches);
    return { caseId: cases.newCustomer ?? resolved.caseId, displayName: resolved.displayName };
  };
  const { setResult } = useQuoteFlow();
  // Which onboarding runs (the navbar's logo switches it): the company name
  // first (the default), or the phone first.
  const flow = useOnboardingFlow();
  // The hero asks for the phone number (digits only): it tells an existing
  // customer (Case D) from a new one in the start modal, which opens first.
  const [phone, setPhone] = useState("");
  // The lead flow: the customer's full name, over the number.
  const [fullName, setFullName] = useState("");
  const [fullNameError, setFullNameError] = useState(false);
  const lead = flow === "lead";
  // The lead flow's onboarding: from Business, no PAN, the email in Risk.
  const leadContent = useMemo(() => leadFlowContent(quoteModal), [quoteModal]);
  // The company-first flow: the legal name, with the MCA type-ahead; sent
  // empty, it shows the error until typed in.
  const [companyName, setCompanyName] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [nameError, setNameError] = useState(false);
  const [startOpen, setStartOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  // Get Instant Quotes pressed: the Quotes skeleton holds the screen until
  // the route swaps (the landing page never shows through the hand-off).
  const [handingOff, setHandingOff] = useState(false);
  const [caseId, setCaseId] = useState<FlowCaseId>("C");
  // The name carried into the modal / Quotes page (canonical when matched).
  const [resolvedName, setResolvedName] = useState("");
  // What the onboarding starts with: the number, and an existing
  // customer's details on file.
  const [prefill, setPrefill] = useState<Record<string, string>>({});
  // Sent (or left) short: the field shows the error in its help row until
  // typed in.
  const [phoneError, setPhoneError] = useState(false);
  // The field's DSL states (Peetal DSL 4749:769…): "+91" only once it's
  // focused or holds a number; a number the info icon put in reads as
  // Prefilled until it's typed over.
  const [phoneFocused, setPhoneFocused] = useState(false);
  const [prefilled, setPrefilled] = useState(false);
  const [knowMoreOpen, setKnowMoreOpen] = useState(false);
  // NetraBot on What Is BimaNetra?: acts out the point under the pointer
  // (back to idle when it leaves), is happy while hovered, and dithers out
  // while × is hovered.
  const botRef = useRef<NetraBotHandle>(null);
  const [botState, setBotState] = useState("idle");
  // Hovering × dithers the bot out; leaving it brings it back.
  const [botAway, setBotAway] = useState(false);
  const closeKnowMore = useCallback(() => {
    setKnowMoreOpen(false);
    setBotState("idle");
    setBotAway(false);
  }, []);
  // Hidden demo shortcut: the info icon cycles the demo numbers (one per
  // case, A → B → C → D); clearing the field starts over.
  const [demoIndex, setDemoIndex] = useState(-1);
  const phoneFieldRef = useRef<HTMLDivElement>(null);
  const cycleDemoPhone = () => {
    const phones = content.demoPhones;
    if (!phones?.length) return;
    const next = (demoIndex + 1) % phones.length;
    setDemoIndex(next);
    setPhone(phones[next].phone);
    setPhoneError(false);
    if (lead) {
      setFullName(phones[next].name ?? "");
      setFullNameError(false);
    }
    setPrefilled(true);
    // Back to the field, so Enter goes on to the quote (not the icon again).
    phoneFieldRef.current?.querySelector("input")?.focus();
  };

  const phoneOk = phone.length === 10;
  const handleSubmit = () => {
    // Already under way: the Enter that continued in the popup lands here
    // too once focus returns to the CTA, and mustn't reopen it.
    if (startOpen || modalOpen) return;
    emitHeroPulse("submit");
    // Company first: the name routes to Case A, B or C, straight into the
    // onboarding.
    if (flow === "company") {
      if (!companyName.trim()) {
        setNameError(true);
        return;
      }
      const { caseId: next, displayName } = routeNew(companyName);
      setCaseId(next);
      setResolvedName(displayName);
      setPrefill({});
      setModalOpen(true);
      return;
    }
    const nameOk = !!fullName.trim();
    if (lead && !nameOk) setFullNameError(true);
    if (!phoneOk) setPhoneError(true);
    if (!phoneOk || (lead && !nameOk)) return;
    preloadQuoteModal();
    setStartOpen(true);
  };

  // The answers given before ‹ went back to the company popup, by company:
  // continuing with the same one picks up where they were.
  const draftRef = useRef<{ key: string; values: Record<string, string> } | null>(null);
  const [resumed, setResumed] = useState(false);

  // The start modal's Continue: an existing customer runs as the product's
  // existing case (D&O: D; Workmen's Compensation: F) with their details on
  // file; a new one routes as routeNew says (D&O: A, B or C; WC: E).
  const startOnboarding = (choice: StartChoice) => {
    // The lead flow carries the hero's name and number; the email is the
    // customer's to type in Risk, so none comes from the account.
    const given: Record<string, string> = lead ? { fullName: fullName.trim(), phone } : { phone };
    let next: FlowCaseId;
    let name: string;
    let base: Record<string, string>;
    if (choice.kind === "returning") {
      next = cases.existing;
      name = choice.legalName;
      base = lead ? choice.company.values : { ...quoteModal.returningCustomer.profile, ...choice.company.values };
    } else {
      const resolved = routeNew(choice.companyName);
      next = resolved.caseId;
      name = resolved.displayName;
      base = {};
    }
    // The same company as before ‹: its answers come back (research done).
    const draft = draftRef.current?.key === `${next}|${name}` ? draftRef.current.values : undefined;
    // Nothing to ask (Office Package, Marine): straight to the thank-you page, with
    // no OTP, as the live flow goes.
    if (lead && quoteModal.steps.length <= LEAD_FIRST_STEP) {
      setResult({ companyName: name, caseId: next, values: { ...base, ...given }, reportInterest: "", leadFlow: true });
      setStartOpen(false);
      setHandingOff(true);
      router.push(withCase(`${product.basePath}/quotes/quote-inquiry`, next));
      return;
    }
    setCaseId(next);
    setResolvedName(name);
    setPrefill({ ...base, ...draft, ...given });
    setResumed(!!draft);
    setStartOpen(false);
    setModalOpen(true);
  };

  // Enter with nothing focused (after a click on the page) opens the quote
  // too, once a number (or name) is in; inside a field or control, that
  // control decides.
  const entered = flow === "company" ? companyName.trim() : lead ? fullName.trim() || phone : phone;
  const submitRef = useRef(handleSubmit);
  useEffect(() => {
    submitRef.current = handleSubmit;
  });
  useEffect(() => {
    if (modalOpen || startOpen || knowMoreOpen) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Enter" || e.defaultPrevented || e.repeat || e.isComposing) return;
      if (e.target !== document.body || !entered) return;
      e.preventDefault();
      submitRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalOpen, startOpen, knowMoreOpen, entered]);

  // Terminal "Go to Quotes" — stash the completed flow (name, case, entered
  // values, Yes/No answer) in the shared store and navigate to the Quotes page.
  const handleComplete = (values: Record<string, string>) => {
    setResult({
      companyName: resolvedName,
      caseId,
      values,
      reportInterest: values["reportInterest"] ?? "",
      // The lead flow verifies the number on the quotes page, over the
      // skeleton, before the quotes show.
      ...(lead && { leadFlow: true, verifyPhone: true }),
    });
    setHandingOff(true);
    setModalOpen(false);
    router.push(withCase(`${product.basePath}/quotes`, caseId));
  };

  return (
    <div className={cn(styles.card, focus && styles.cardFocus)}>
      <div className={styles.top}>
        {topSlot}
        {/* BimaNetra's personalisation and its Know More: only for a product
            with Netra (not Workmen's Compensation). */}
        {features.netra && (
          <div className={styles.promoBanner}>
            <div className={styles.promoLeft}>
              <IndicatorBadge label={content.promoBadge} tone="secondary" />
              <span className={styles.promoLabel}>{content.promoLabel}</span>
            </div>
            <div className={styles.promoRight}>
              <button type="button" className={styles.promoLink} onClick={() => setKnowMoreOpen(true)} aria-haspopup="dialog">
                {content.promoLinkLabel}
              </button>
            </div>
          </div>
        )}
      </div>
      <div className={styles.bottom}>
        <div className={styles.nameField} data-flow={flow} ref={phoneFieldRef}>
          {flow === "company" ? (
            // The original flow: the legal name, with the MCA type-ahead.
            <CompanyField
              placeholder={content.companyFlow.placeholder}
              tooltip={content.companyFlow.tooltip}
              content={content.companySearch}
              value={companyName}
              accepted={accepted}
              onChange={(v, a) => {
                setCompanyName(v);
                setAccepted(a);
                setNameError(false);
              }}
              onSubmit={handleSubmit}
              demoNames={content.demoNames}
              error={nameError ? content.companyFlow.emptyError : undefined}
              onFocus={preloadQuoteModal}
            />
          ) : lead ? (
            // The lead flow (Figma 2074:22728): the full name, then the number
            // with "+91" always shown. Either info icon cycles the demo
            // customers (name and number, A → B → C → D).
            <div className={styles.leadFields}>
              <InteractiveInput
                size="lg"
                placeholder={content.leadFlow.namePlaceholder}
                name="name"
                value={fullName}
                onFocus={preloadQuoteModal}
                onChange={(v) => {
                  setFullName(v);
                  setFullNameError(false);
                  setPrefilled(false);
                  emitHeroPulse("typing");
                }}
                status={fullNameError ? "error" : fullName.trim() ? (prefilled ? "userFilled" : "success") : "empty"}
                helpText={fullNameError ? content.leadFlow.nameError : undefined}
                helpTone="error"
                showHelp
                clearable
                onClear={() => setDemoIndex(-1)}
                infoTooltip={content.leadFlow.nameTooltip}
                onInfoClick={cycleDemoPhone}
                // Enter with the number still to come moves on to it (no
                // error on a field they haven't reached yet).
                onSubmit={() => {
                  if (fullName.trim() && !phoneOk) phoneFieldRef.current?.querySelector<HTMLInputElement>('input[name="phone"]')?.focus();
                  else handleSubmit();
                }}
              />
              <InteractiveInput
                size="lg"
                placeholder={content.leadFlow.phonePlaceholder}
                prefix={content.inputPrefix}
                name="phone"
                inputMode="tel"
                value={formatPhone(phone)}
                onFocus={preloadQuoteModal}
                onBlur={() => {
                  if (phone && !phoneOk) setPhoneError(true);
                }}
                onChange={(v) => {
                  setPhone(formatPhone(v).replace(/\s/g, ""));
                  setPhoneError(false);
                  setPrefilled(false);
                  emitHeroPulse("typing");
                }}
                status={phoneError ? "error" : prefilled && phoneOk ? "userFilled" : phoneOk ? "success" : "empty"}
                helpText={phoneError ? content.phoneError : undefined}
                helpTone="error"
                showHelp
                clearable
                onClear={() => setDemoIndex(-1)}
                infoTooltip={content.inputTooltip}
                onInfoClick={cycleDemoPhone}
                onSubmit={handleSubmit}
              />
            </div>
          ) : (
            <InteractiveInput
              size="lg"
              // Active: "+91" and the caret, no placeholder.
              placeholder={phoneFocused ? undefined : content.inputPlaceholder}
              prefix={phoneFocused || phone ? content.inputPrefix : undefined}
              name="phone"
              inputMode="tel"
              value={formatPhone(phone)}
              onFocus={() => {
                setPhoneFocused(true);
                preloadQuoteModal();
              }}
              // Left short: Error.
              onBlur={() => {
                setPhoneFocused(false);
                if (phone && !phoneOk) setPhoneError(true);
              }}
              onChange={(v) => {
                setPhone(formatPhone(v).replace(/\s/g, ""));
                setPhoneError(false);
                setPrefilled(false);
                emitHeroPulse("typing");
              }}
              status={phoneError ? "error" : prefilled && phoneOk ? "userFilled" : phoneOk ? "success" : "empty"}
              helpText={phoneError ? content.phoneError : undefined}
              helpTone="error"
              showHelp={phoneError}
              clearable
              onClear={() => {
                setDemoIndex(-1);
                setPrefilled(false);
              }}
              infoTooltip={content.inputTooltip}
              onInfoClick={cycleDemoPhone}
              onSubmit={handleSubmit}
            />
          )}
        </div>
        <div className={styles.actions}>
          <CtaButton
            label={content.ctaLabel}
            meta={content.ctaMeta}
            onClick={handleSubmit}
          />
        </div>
        {focus && (
          <p className={styles.privacy}>{focus.privacyLine}</p>
        )}
      </div>
      {bottomSlot}
      <StartModal
        open={startOpen}
        onClose={() => setStartOpen(false)}
        content={content}
        customer={quoteModal.returningCustomer}
        phone={phone}
        onPhoneChange={setPhone}
        phoneMessage={quoteModal.validationMessages.phone ?? content.phoneError}
        onContinue={startOnboarding}
        askPhone={!lead}
      />
      <QuoteModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        content={lead ? leadContent : quoteModal}
        // The lead flow starts on Business.
        firstStep={lead ? LEAD_FIRST_STEP : 0}
        // ‹ on the first step (there's no ×): back to the company popup (lead),
        // the start modal (phone) or the hero (company).
        onBack={(values) => {
          draftRef.current = { key: `${caseId}|${resolvedName}`, values };
          setModalOpen(false);
          if (flow !== "company") setStartOpen(true);
        }}
        // An existing customer (D) runs on Case A's research and quotes;
        // Workmen's Compensation's E and F on Case C's (nothing researched).
        caseId={dataCase(caseId)}
        companyName={resolvedName}
        initialValues={prefill}
        resume={resumed}
        onComplete={handleComplete}
        backdrop={
          quotesPreview && (
            <QuotesBackdrop preview={quotesPreview} caseId={features.personalisedQuote === false ? "C" : dataCase(caseId)} tabs={features.detailsTabs} assist={features.chat} />
          )
        }
        handingOff={handingOff}
      />
      {features.netra && (
        <SideDrawer
          open={knowMoreOpen}
          onClose={closeKnowMore}
          title={content.knowMore.title}
          closeLabel={content.knowMore.closeLabel}
          placement="center"
          // Wide enough for the three points side by side.
          width={720}
          // NetraBot itself, over the title: it rises in and watches the pointer.
          aboveTitle={
            // Hovering the bot itself makes it happy.
            <span className={styles.knowMoreBot} onPointerEnter={() => setBotState("happyIdle")} onPointerLeave={() => setBotState("idle")}>
              <NetraBot ref={botRef} state={botState} follow="page" size={56} visible={knowMoreOpen && !botAway} enter="blurRise" exit="ditherOut" />
            </span>
          }
          onCloseHover={setBotAway}
        >
          <div className={styles.knowMore}>
            <p className={styles.knowMoreIntro}>{content.knowMore.intro}</p>
            <ul className={styles.knowMoreList}>
              {content.knowMore.points.map((point, i) => (
                <li
                  key={point.title}
                  className={styles.knowMorePoint}
                  onPointerEnter={() => {
                    const act = POINT_BOT[i];
                    if (!act) return;
                    if ("react" in act) botRef.current?.react(act.react);
                    else setBotState(act.state);
                  }}
                  onPointerLeave={() => setBotState("idle")}
                >
                  <span className={styles.knowMoreTitle}>{point.title}</span>
                  <span className={styles.knowMoreBody}>{point.body}</span>
                </li>
              ))}
            </ul>
          </div>
        </SideDrawer>
      )}
    </div>
  );
}
