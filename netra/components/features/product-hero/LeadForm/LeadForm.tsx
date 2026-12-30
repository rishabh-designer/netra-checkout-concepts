"use client";

import { NON_INSTANT_COPY } from "@netra/lib/live/copy";
import { useEffect, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import type { CompanyPopupContent, CompanySearchContent, KnowMoreContent, LeadFlowContent, LoginContent } from "@netra/types/productPage";
import type { L1QuestionCopy, LiveOnboardingContent } from "@netra/components/features/quote-modal/LiveOnboarding";
import type { ProductStep } from "@netra/lib/live/product-steps";
import { useCompanySearch, type CompanyRecord } from "@netra/lib/live/useCompanySearch";
import { emitHeroPulse } from "@netra/lib/heroPulse";
import { markExpertQuote } from "@netra/lib/live/phone-check";
import { IndicatorBadge } from "@netra/components/ui/IndicatorBadge";
import { CtaButton } from "@netra/components/ui/CtaButton";
import { InteractiveInput } from "@netra/components/ui/InteractiveInput";
import { formatPhone } from "@netra/lib/utils";
import { CompanyField, companyReady } from "../CompanyField";
import { useOnScreen } from "@netra/lib/hooks/useOnScreen";
import styles from "./LeadForm.module.css";

const loadKnowMore = () => import("./KnowMoreDrawer").then((m) => m.KnowMoreDrawer);
const loadOnboarding = () => import("@netra/components/features/quote-modal/LiveOnboarding").then((m) => m.LiveOnboarding);
// Loaded on demand: Know More on hover, the onboarding when the field is focused.
const KnowMoreDrawer = dynamic(loadKnowMore, { ssr: false });
const LiveOnboarding = dynamic(loadOnboarding, { ssr: false });

export interface LeadFormCopy {
  promoBadge: string;
  promoLabel: string;
  promoLinkLabel: string;
  knowMore: KnowMoreContent;
  companyFlow: { placeholder: string; tooltip: string; emptyError: string };
  leadFlow: LeadFlowContent;
  companyPopup: CompanyPopupContent;
  companySearch: CompanySearchContent;
  ctaLabel: string;
  ctaMeta: string;
  onboarding: LiveOnboardingContent;
}

export interface LeadFormProps {
  copy: LeadFormCopy;
  /** Login popup copy; the onboarding asks for the OTP inside it. */
  login: LoginContent;
  showBadge?: boolean;
  isEmailFieldHide?: boolean;
  isEmailOptional?: boolean;
  /** Rendered above the banner (the product's artwork). */
  topSlot?: ReactNode;
  /** Product-specific wording for the questions, if any. */
  questionCopy?: L1QuestionCopy;
  /** D&O: the Business and Risk steps use the D&O partner API. */
  dno?: boolean;
  /** The engine product key for the pre-OTP prefill ("dno"), from lib/uw/products.ts. */
  netraProduct?: string;
  /**
   * The underwriting engine covers this product: the onboarding runs its research panel; without
   * it, a plain guide (nothing is researched). Default: as `dno`.
   */
  research?: boolean;
  /** The "Personalise my quote with BimaNetra" banner and its Know More (off for a product without Netra). */
  personalise?: boolean;
  /** Insurers price this product online (the site's Immediate Purchase). Off: no "in 2 Minutes", and the onboarding
   *  ends on "Get My Quotes" (an expert sends the quotes). */
  instant?: boolean;
  /** The product's onboarding steps (pill and title per step). */
  steps?: ProductStep[];
  /**
   * How the hero starts: "lead" (the default) takes the full name and number, then the
   * company popup and the onboarding from Business; "company" takes the legal name first.
   */
  start?: "lead" | "company";
}

/** As the site's lead form: letters and spaces, each word capitalised. */
const tidyName = (v: string) =>
  v
    .replace(/[^a-zA-Z\s]/g, "")
    .split(" ")
    .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : ""))
    .join(" ");
/** As the site's lead form: at least 3 characters. */
const nameValid = (v: string) => v.trim().length >= 3;
/** As the site's lead form: 10 digits, starting with 5 to 9. */
const phoneValid = (v: string) => /^[5-9]\d{9}$/.test(v);

/**
 * Product hero lead form. By default (the lead flow) it takes the full name and number; Get My
 * Quote saves them as the lead, then the company popup and the onboarding from Business. The
 * company-first start takes the legal name (MCA type-ahead) and opens the onboarding on Profile.
 */
export function LeadForm({ copy, login, showBadge, isEmailFieldHide, isEmailOptional, topSlot, questionCopy, dno, netraProduct, research = !!dno, personalise = true, instant = true, steps, start = "lead" }: LeadFormProps) {
  const lead = start === "lead";
  // The lead flow: the full name and number (digits only).
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [fullNameError, setFullNameError] = useState(false);
  const [phoneError, setPhoneError] = useState(false);
  // What the onboarding saves as the lead: the details as they were when Get Quotes was pressed.
  const [contact, setContact] = useState<{ name: string; phone: string; website: string }>();
  // Honeypot, as the classic form's: hidden from people; autofill bots fill it in.
  const [website, setWebsite] = useState("");
  const phoneRef = useRef<HTMLDivElement>(null);
  const [name, setName] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [record, setRecord] = useState<CompanyRecord>();
  const [nameError, setNameError] = useState(false);
  // Once a registry entry is picked, stop searching until the name is edited.
  const { records, searching } = useCompanySearch(record ? "" : name);
  // null until first opened, so neither popup's code loads before then.
  const [knowMoreOpen, setKnowMoreOpen] = useState<boolean | null>(null);
  const [onboardingOpen, setOnboardingOpen] = useState<boolean | null>(null);

  const submit = () => {
    // Already under way: an Enter that continued in a popup can land here too, and mustn't reopen it.
    if (onboardingOpen) return;
    emitHeroPulse("submit");
    if (lead) {
      const nameOk = nameValid(fullName);
      const phoneOk = phoneValid(phone);
      setFullNameError(!nameOk);
      setPhoneError(!phoneOk);
      if (!nameOk || !phoneOk) return;
      setContact({ name: fullName.trim(), phone, website });
      markExpertQuote(!instant);
      setOnboardingOpen(true);
      return;
    }
    // Same rule as the field's tick: a picked record, "Enter New Company", or 4+ characters.
    if (!record && !companyReady(name, accepted)) {
      setNameError(true);
      return;
    }
    setOnboardingOpen(true);
  };

  // Enter with nothing focused also submits, while the form is in view and a name is in;
  // inside a field, that field handles Enter.
  const submitRef = useRef(submit);
  submitRef.current = submit;
  const cardRef = useRef<HTMLDivElement>(null);
  const inView = useOnScreen(cardRef, { initial: false });
  const idle = inView && !onboardingOpen && !knowMoreOpen && !!(lead ? fullName.trim() || phone : name.trim());
  useEffect(() => {
    if (!idle) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || e.defaultPrevented || e.repeat || e.isComposing || e.target !== document.body) return;
      e.preventDefault();
      submitRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [idle]);

  return (
    <div ref={cardRef} className={styles.card}>
      {/* Artwork (where the product has it) and the BimaNetra banner (products with Netra). */}
      <div className={styles.top}>
        {topSlot}
        {personalise && (
        <div className={styles.promo}>
          <div className={styles.promoLeft}>
            <IndicatorBadge label={copy.promoBadge} tone="secondary" />
            <span className={styles.promoLabel}>{copy.promoLabel}</span>
          </div>
          <button
            type="button"
            className={styles.promoLink}
            onPointerEnter={loadKnowMore}
            onClick={() => setKnowMoreOpen(true)}
            aria-haspopup="dialog"
          >
            {copy.promoLinkLabel}
          </button>
        </div>
        )}
      </div>
      <div className={styles.bottom}>
        {lead ? (
          // The lead flow (Figma 2074:22728): the full name, then the number with "+91" always shown.
          <div className={styles.leadFields}>
            <input className={styles.honeypot} name="website" tabIndex={-1} autoComplete="off" aria-hidden value={website} onChange={(e) => setWebsite(e.target.value)} />
            <div className={styles.nameField}>
              <InteractiveInput
                size="lg"
                placeholder={copy.leadFlow.namePlaceholder}
                name="name"
                autoComplete="name"
                value={fullName}
                onFocus={loadOnboarding}
                onChange={(v) => {
                  setFullName(tidyName(v));
                  setFullNameError(false);
                  emitHeroPulse("typing");
                }}
                onBlur={() => fullName && setFullNameError(!nameValid(fullName))}
                status={fullNameError ? "error" : nameValid(fullName) ? "success" : "empty"}
                helpText={fullNameError ? copy.leadFlow.nameError : undefined}
                helpTone="error"
                showHelp
                clearable
                infoTooltip={copy.leadFlow.nameTooltip}
                // Enter with the number still to come moves on to it.
                onSubmit={() => {
                  if (nameValid(fullName) && !phoneValid(phone)) phoneRef.current?.querySelector<HTMLInputElement>('input[name="phone"]')?.focus();
                  else submit();
                }}
              />
            </div>
            <div ref={phoneRef} className={styles.nameField}>
              <InteractiveInput
                size="lg"
                placeholder={copy.leadFlow.phonePlaceholder}
                prefix={copy.leadFlow.phonePrefix}
                name="phone"
                inputMode="tel"
                autoComplete="tel-national"
                value={formatPhone(phone)}
                onFocus={loadOnboarding}
                // formatPhone drops a pasted +91 / 0 before the digits are kept.
                onChange={(v) => {
                  setPhone(formatPhone(v).replace(/\s/g, "").slice(0, 10));
                  setPhoneError(false);
                  emitHeroPulse("typing");
                }}
                onBlur={() => phone && setPhoneError(!phoneValid(phone))}
                status={phoneError ? "error" : phoneValid(phone) ? "success" : "empty"}
                helpText={phoneError ? copy.leadFlow.phoneError : undefined}
                helpTone="error"
                showHelp
                clearable
                infoTooltip={copy.leadFlow.phoneTooltip}
                onSubmit={submit}
              />
            </div>
          </div>
        ) : (
        <div className={styles.nameField}>
          <CompanyField
            placeholder={copy.companyFlow.placeholder}
            tooltip={copy.companyFlow.tooltip}
            content={copy.companySearch}
            value={name}
            records={records}
            searching={searching}
            accepted={accepted}
            onChange={(v, a, r) => {
              setName(v);
              setAccepted(a);
              setRecord(r);
              setNameError(false);
            }}
            onSubmit={submit}
            error={nameError ? copy.companyFlow.emptyError : undefined}
            onFocus={loadOnboarding}
          />
        </div>
        )}
        <CtaButton label={copy.ctaLabel} meta={instant ? copy.ctaMeta : ""} onClick={submit} />
      </div>
      {knowMoreOpen !== null && (
        <KnowMoreDrawer open={knowMoreOpen} onClose={() => setKnowMoreOpen(false)} content={copy.knowMore} />
      )}
      {onboardingOpen !== null && (
        <LiveOnboarding
          open={onboardingOpen}
          onClose={() => setOnboardingOpen(false)}
          content={instant ? copy.onboarding : { ...copy.onboarding, ctaLabel: NON_INSTANT_COPY.ctaLabel }}
          login={login}
          company={{ name: name.trim(), record }}
          // The lead flow: the hero's name and number; the company is picked in the popup.
          contact={lead ? contact : undefined}
          companyPopup={copy.companyPopup}
          companySearch={copy.companySearch}
          questionCopy={questionCopy}
          showBadge={showBadge}
          isEmailFieldHide={isEmailFieldHide}
          isEmailOptional={isEmailOptional}
          dno={dno}
          netraProduct={netraProduct}
          research={research}
          steps={steps}
        />
      )}
    </div>
  );
}
