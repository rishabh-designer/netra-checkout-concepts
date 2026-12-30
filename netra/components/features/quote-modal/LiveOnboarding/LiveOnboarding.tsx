"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type MutableRefObject, type ReactNode } from "react";
import dynamic from "next/dynamic";
import StateContext from "@/StateContext";
import { usePurchaseFlow } from "@/ContextAPI/PurchaseFlowContext";
import L1QuestionContext from "@/ContextAPI/L1Question";
import useLeadFlow from "@/component/v3/ProductElements/ProductBannerForm/useLeadFlow";
import L1QuestionForm from "@/component/L1QuestionForm";
import { readToken, saveUserCompany } from "@/services/clientService";
import { validateEmail } from "@/utils";
import type { CompanyPopupContent, CompanySearchContent, EmailOnRiskContent, LoginContent, QuoteModalContent, QuoteModalField } from "@netra/types/productPage";
import type { CompanyRecord } from "@netra/lib/live/useCompanySearch";
import { markPhoneCheck } from "@netra/lib/live/phone-check";
import { isNetraProduct } from "@netra/lib/ui-flag";
import { productUiFor } from "@netra/lib/live/product-ui";
import { riskComplete, riskFormFor, savedRiskAnswers, saveRiskAnswers, type RiskAnswers } from "@netra/lib/live/risk-questions";
import { DEFAULT_STEPS, type ProductStep } from "@netra/lib/live/product-steps";
import { displayText } from "@netra/lib/live/question-copy";
import type { CompanyChoice } from "@netra/components/features/product-hero/CompanyPopup";
import { byLastUsed, type OwnCompany } from "@netra/lib/live/own-companies";
import type { QuotesPreview } from "@netra/types/quotesPage";
import { QuotesBackdrop } from "@netra/components/features/quotes/QuotesBackdrop";
import { PhoneOtpModal } from "@netra/components/features/login/PhoneOtpModal";
import { InteractiveInput, type FieldStatus, type InteractiveInputProps } from "@netra/components/ui/InteractiveInput";
import { formatPhone } from "@netra/lib/utils";
import { completionsFor } from "@netra/lib/completions";
import { QuoteModal, type QuoteModalProps } from "../QuoteModal/QuoteModal";
import { DNO_COPY } from "@netra/lib/dno/copy";
import { prefillAnswers, type L1Question } from "@netra/lib/dno/l1-prefill";
import { L1BeforeCoverageContext, L1HoldContext, L1PrefillContext, L1SubmitContext, type L1Prefill } from "./L1Controls";
import { L1_CONTROLS } from "./controls";
import { RiskStep } from "./RiskStep";
import { useDnoPrefill, type DnoPrefillTarget } from "./useDnoPrefill";
import { netraGrantOf } from "@netra/lib/dno/journey";
import { SumInsuredPredictionContext, type SumInsuredCopy } from "./SumInsuredPrediction";
import { useHasQuestions, useOnboardingQuestions, useSumInsuredPrediction, type L1QuestionCopy } from "./useOnboardingQuestions";
import styles from "./LiveOnboarding.module.css";

export type { L1QuestionCopy };

// The lead flow's company popup, after the hero's name and number.
const CompanyPopup = dynamic(
  () => import("@netra/components/features/product-hero/CompanyPopup").then((m) => m.CompanyPopup),
  { ssr: false },
);

/** Onboarding copy (a slice of the product page's quoteModal). */
export type LiveOnboardingContent = Pick<
  QuoteModalContent,
  "engine" | "stepperLabels" | "continueLabel" | "ctaLabel" | "submitBlocked" | "validationMessages"
> & {
  /** Keys: name, fullName, phone, email. */
  profileFields: QuoteModalField[];
  /** Help text under the company name when it was picked from the MCA registry. */
  mcaNameHelp: string;
  /** The lead flow's email, asked on the last step (before the coverage question, when that's there), or in the
   *  company popup when the product has no questions. */
  emailOnRisk: EmailOnRiskContent;
  /** The panel for products the underwriting engine doesn't cover yet (a guide, no research claims). */
  engineGuide: QuoteModalContent["engine"];
  /** Quotes page skeleton shown behind the modal. */
  quotesPreview: QuotesPreview;
  sumInsured: SumInsuredCopy;
};

/** The company from the hero's field: typed, or picked from the registry. */
export interface OnboardingCompany {
  name: string;
  record?: CompanyRecord;
  /** One of a returning customer's companies: its CIN/LLPIN, when it has one. */
  cin?: string;
}

/** The company's CIN/LLPIN, if known (the D&O prefill needs one). */
const cinOf = (c: OnboardingCompany) => c.record?.cin ?? c.cin;

/** The company save's response, as far as the onboarding reads it. */
interface SavedCompanyResponse {
  company?: { id?: number | string; companyName?: string };
  netra?: unknown;
}

/** The lead flow's hero details, saved as the lead when the onboarding opens. */
export interface OnboardingContact {
  name: string;
  /** 10 digits. */
  phone: string;
  /** The hero's honeypot (empty for people; autofill bots fill it in). */
  website?: string;
}

/** Custom label/tooltip per L1 question, keyed by leadSchemaName ("" = no tooltip). Other questions keep the API's text. */

export interface LiveOnboardingProps {
  open: boolean;
  onClose: () => void;
  content: LiveOnboardingContent;
  /** "Welcome Back" OTP popup copy (same as the navbar Login). */
  login: LoginContent;
  company: OnboardingCompany;
  /** Custom wording for the product's questions (used for D&O). */
  questionCopy?: L1QuestionCopy;
  showBadge?: boolean;
  isEmailFieldHide?: boolean;
  isEmailOptional?: boolean;
  /** D&O: a company picked from the registry (with a CIN) has its answers pre-filled from its records. */
  dno?: boolean;
  /**
   * The engine product key for the prefill ("dno", from lib/uw/products.ts): the company save asks the
   * gateway for a pre-OTP token for it. Without it (or `dno`), no prefill.
   */
  netraProduct?: string;
  /**
   * The underwriting engine covers this product (lib/uw/products.ts). Without it: the plain guide
   * instead of the research panel, and no predicted sum insured. Default: as `dno`.
   */
  research?: boolean;
  /** The product's onboarding steps (lib/live/product-steps.ts): pill and title per step, and what it asks. */
  steps?: ProductStep[];
  /**
   * The lead flow: the hero's name and number. Opening saves them as the lead, then the company
   * popup asks for the company and the onboarding starts on Business (no Profile step); the email
   * is asked on the last step, and the number is verified on the quotes page. Without it, the company-first
   * flow: Profile (with `company` from the hero), then Business and Risk.
   */
  contact?: OnboardingContact;
  /** The company popup's copy (lead flow). */
  companyPopup?: CompanyPopupContent;
  companySearch?: CompanySearchContent;
}

/** Maps profile fields to useLeadFlow's field names. */
const FLOW_FIELD: Record<string, "name" | "phoneNumber" | "emailAddress"> = {
  fullName: "name",
  phone: "phoneNumber",
  email: "emailAddress",
};

type Screen = "profile" | "company" | "risk" | "questions";
type LeadCompany = { name: string; value: string | number };

/** The engine questions' step: its pill and title. */
const RISK_LABEL = "Risk";

/** What the business name step saves: an MCA record (by CIN), one of the user's companies (by id), or a new name. */
function leadCompany(company: OnboardingCompany, client: { companies?: OwnCompany[] } | null): LeadCompany {
  if (company.record) return { name: company.record.legalName, value: company.record.cin };
  const typed = company.name.trim();
  const own = client?.companies?.find((c) => c.companyName?.trim().toLowerCase() === typed.toLowerCase());
  return own ? { name: own.companyName, value: own.id } : { name: typed, value: "0" };
}

/** What L1QuestionForm passes its Layout for the section's button. */
interface L1Actions {
  submit: () => void;
  disabled: boolean;
  loading: boolean;
}

/** Lets the modal's own back and submit buttons drive the L1 form. */
interface QuestionsBridge {
  back: MutableRefObject<(() => void) | undefined>;
  submit: MutableRefObject<(() => void) | undefined>;
  setState: (state: { disabled: boolean; loading: boolean }) => void;
}
const QuestionsBridgeContext = createContext<QuestionsBridge | null>(null);

/** Renders only the L1 fields; the modal draws the title, step pills, back and submit buttons. */
function QuestionsLayout({ handleBackButton, actions, children }: { handleBackButton?: () => void; actions?: L1Actions; children?: ReactNode }) {
  const bridge = useContext(QuestionsBridgeContext);
  const disabled = actions?.disabled ?? true;
  const loading = !!actions?.loading;
  // Latest handlers for the modal's buttons; they close over the form's current answers.
  if (bridge) {
    bridge.back.current = handleBackButton;
    bridge.submit.current = actions && !disabled && !loading ? actions.submit : undefined;
  }
  useEffect(() => bridge?.setState({ disabled, loading }), [bridge, disabled, loading]);
  const submit = useCallback(() => bridge?.submit.current?.(), [bridge]);
  return <L1SubmitContext.Provider value={submit}>{children}</L1SubmitContext.Provider>;
}

/**
 * BimaNetra onboarding on the site's lead APIs. It reuses the classic form's steps, so leads,
 * tracking and session data match.
 * - Lead flow (`contact`, the default): the hero's name and number are saved as the lead, the
 *   company popup saves the company, then the Risk step (E&O / PI and CGL with BimaNetra) and the
 *   product's L1 questions step by step, with the email on the last; the number is verified on the quotes page. A product with no questions ends on
 *   the company popup, which asks the email too.
 * - Company-first: Profile (contact details + OTP), then the company is saved, then Business and Risk.
 */
const NO_COPY: L1QuestionCopy = {};

export function LiveOnboarding({ open, onClose, content, login, company: heroCompany, questionCopy = NO_COPY, showBadge = false, isEmailFieldHide = false, isEmailOptional = false, dno: dnoProduct = false, netraProduct, research = dnoProduct, steps = DEFAULT_STEPS, contact, companyPopup, companySearch }: LiveOnboardingProps) {
  const { currentClient, setCurrentClient, currentProduct, leadId } = useContext(StateContext);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- the site's context is untyped JS
  const purchase = usePurchaseFlow() as any;
  // The new quotes page (and its phone check) is only for products whose whole journey is new;
  // the rest hand off to the classic quotes page, which verifies the number itself.
  const newQuotesPage = isNetraProduct(currentProduct);
  // The skeleton behind the modal draws the product's own quotes page (no Ask Netra or Score tab without Netra).
  const features = productUiFor(currentProduct);
  // E&O / PI and CGL with BimaNetra: the engine's own questions come first, before the site's.
  const riskForm = features.enginePanel ? riskFormFor(currentProduct) : undefined;
  const [riskAnswers, setRiskAnswers] = useState<RiskAnswers>({});
  const { sectionWiseQuestion, setFormL1AnswerData, L1Answer: savedAnswers } = useContext(L1QuestionContext);
  const lead = !!contact;
  const startScreen: Screen = lead ? "company" : "profile";
  const [screen, setScreen] = useState<Screen>(startScreen);
  // The lead flow's company comes from the popup (a ref too: the save's callback reads it before
  // the next render); the company-first flow's from the hero.
  const [leadPick, setLeadPick] = useState<OnboardingCompany>({ name: "" });
  const leadPickRef = useRef<OnboardingCompany>(leadPick);
  const company = lead ? leadPick : heroCompany;
  const dno = useDnoPrefill();
  // The prefill runs before any OTP (as every product, the number is verified on the quotes page),
  // through the gateway with the token the company save returned (lib/dno/api.ts). If it can't run,
  // the questions stay empty.
  const dnoTarget = useRef<DnoPrefillTarget | null>(null);
  const startPrefill = () => {
    if (!dnoTarget.current) return;
    void dno.start(dnoTarget.current);
  };
  // The saved company (the lead flow saves the email on it from the last step).
  const savedCompany = useRef<{ id?: number | string; companyName?: string }>();
  // Asked of the company save only for a product the engine prefills.
  const prefillProduct = dnoProduct ? netraProduct : undefined;
  // After the company is saved: the questions, pre-filled for a company with a CIN when the save
  // returned a pre-OTP token (`netra`: null when the gateway can't run the prefill for it).
  const showQuestions = (show: boolean, saved?: SavedCompanyResponse) => {
    // ‹ on the first of the site's questions.
    if (!show) return setScreen(riskForm ? "risk" : startScreen);
    setScreen(riskForm ? "risk" : "questions");
    savedCompany.current = saved?.company;
    if (riskForm) setRiskAnswers(savedRiskAnswers(riskForm.product, saved?.company?.id ?? ""));
    const picked = lead ? leadPickRef.current : company;
    const cin = prefillProduct ? cinOf(picked) : undefined;
    const grant = netraGrantOf(saved, prefillProduct);
    dnoTarget.current = cin && grant ? { companyId: String(saved?.company?.id ?? ""), cin, grant } : null;
    startPrefill();
  };
  // The lead flow asks the email last, not with the contact details.
  const flow = useLeadFlow({
    setShowL1Question: showQuestions,
    isEmailFieldHide: lead || isEmailFieldHide,
    isEmailOptional,
    netraProduct: prefillProduct,
  });
  const { formData } = flow;
  const [l1State, setL1State] = useState({ disabled: true, loading: false });
  const questionsBack = useRef<() => void>();
  const questionsSubmit = useRef<() => void>();
  const bridge = useMemo<QuestionsBridge>(() => ({ back: questionsBack, submit: questionsSubmit, setState: setL1State }), []);
  // What the form doesn't check itself (an amount to fill in): Continue waits for it.
  const [holds, setHolds] = useState<ReadonlySet<string>>(new Set());
  const hold = useCallback((key: string, on: boolean) => {
    setHolds((was) => {
      if (was.has(key) === on) return was;
      const next = new Set(was);
      if (on) next.add(key);
      else next.delete(key);
      return next;
    });
  }, []);
  // The product's questions over its steps, and the pills, title and panel tasks for them (Profile first,
  // skipped by the lead flow).
  const questions = useOnboardingQuestions(steps, questionCopy);
  const stepLabels = [...(riskForm ? [RISK_LABEL] : []), ...questions.labels].join("|");
  const modalContent = useMemo(() => {
    const labels = stepLabels.split("|");
    const stepperLabels = [content.stepperLabels[0], ...labels];
    // The research panel (D&O) has a task per step already; it's used only when they line up.
    if (research && content.engine.tasks.length === stepperLabels.length) return { ...content, stepperLabels };
    const guide = content.engineGuide;
    return {
      ...content,
      stepperLabels,
      engine: {
        ...guide,
        headingLabels: [guide.headingLabels[0], ...labels],
        tasks: [guide.tasks[0], ...labels.map((label) => ({ activeLabel: label, doneLabel: `${label} Confirmed`, hasSearch: false }))],
      },
    };
  }, [content, stepLabels, research]);
  // A predicted cover only where the engine runs; elsewhere the coverage question is asked as is.
  const prediction = useSumInsuredPrediction(
    content.sumInsured,
    research ? questions.coverage : undefined,
    cinOf(company) ?? company.name,
    dno.prefill?.suggestedSumInsuredInr,
    dno.answerIds?.limits,
  );

  // What the prefill knows replaces a returning customer's saved answers; where it knows nothing, theirs stay.
  const prefilled = useMemo(
    () => (dno.prefill ? prefillAnswers(dno.prefill, (sectionWiseQuestion as L1Question[][]).flat(), dno.answerIds) : []),
    [dno.prefill, dno.answerIds, sectionWiseQuestion],
  );
  // Also re-applied when the saved answers arrive, as they load alongside and replace the form's answers.
  // The customer's own changes stay: they don't change the saved answers.
  useEffect(() => {
    if (!prefilled.length) return;
    type Answers = Record<string, Record<string, { value?: unknown } | undefined> | undefined>;
    (setFormL1AnswerData as (update: (prev: Answers) => Answers) => void)((prev) => {
      const differ = prefilled.filter((p) => prev[p.section]?.[p.questionId]?.value !== p.answer.value);
      if (!differ.length) return prev;
      const next = { ...prev };
      for (const p of differ) next[p.section] = { ...next[p.section], [p.questionId]: p.answer };
      return next;
    });
  }, [prefilled, savedAnswers, setFormL1AnswerData]);
  const prefillView = useMemo<L1Prefill>(
    () => ({
      waiting: dno.waiting,
      fetched: new Set(prefilled.filter((p) => !p.confirmed).map((p) => displayText(p.answer.name))),
      fetchingLabel: DNO_COPY.business.fetching,
      fetchedHelp: DNO_COPY.business.fetched,
    }),
    [dno.waiting, prefilled],
  );

  // OTP sent: show the "Welcome Back" popup over Profile (or the company popup) until it's verified
  // or the number changes. The lead flow only gets one if the site asks for the code.
  const otpOpen = open && screen !== "questions" && screen !== "risk" && !flow.isStepOneActive && !flow.isStepTwoActive;
  // Closing stops waiting for the prefill.
  useEffect(() => {
    if (open || !dno.waiting) return;
    dno.reset();
    setScreen(startScreen);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- on close only
  }, [open]);
  // A different company was picked: drop its prefill and questions (contact details are kept).
  const companyKey = cinOf(company) ?? company.name;
  const lastCompany = useRef(companyKey);
  useEffect(() => {
    if (lastCompany.current === companyKey) return;
    lastCompany.current = companyKey;
    dno.reset();
    setScreen(startScreen);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- on a new company only
  }, [companyKey]);
  // Verified (or signed straight in): save the company. Done here, not after the call, so it sees the signed-in user.
  const saveOnVerify = useRef(false);
  useEffect(() => {
    if (!flow.isStepTwoActive || !saveOnVerify.current) return;
    saveOnVerify.current = false;
    flow.handleStepTwoContinue(undefined, leadCompany(company, currentClient));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per verification
  }, [flow.isStepTwoActive]);

  // Lead flow: opening saves the hero's name and number as the lead (once per set of details).
  // Its answer has the customer's companies for the popup.
  const postedContact = useRef<string>();
  useEffect(() => {
    if (!open || !contact) return;
    const key = `${contact.name}|${contact.phone}`;
    if (postedContact.current === key) return;
    postedContact.current = key;
    setScreen("company");
    // Signed in with this number already: nothing to save.
    if (flow.isStepTwoActive && currentClient?.mobile === contact.phone) return;
    flow.setStepTwoActive(false);
    flow.setStepOneActive(true);
    void flow.postData(undefined, { name: contact.name, phoneNumber: contact.phone, emailAddress: "", website: contact.website ?? "" }).then((ok) => {
      // Not saved (the site shows why): back to the hero to correct it.
      if (ok) return;
      postedContact.current = undefined;
      onClose();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per opening with new details
  }, [open, contact]);

  // The returning customer's companies for the popup, last used first (it starts on that one).
  const ownCompanies = useMemo<OwnCompany[]>(
    () => byLastUsed(((currentClient?.companies as OwnCompany[] | undefined) ?? []).filter((c) => c?.id && c?.companyName)),
    [currentClient?.companies],
  );
  // Company popup → save the company (the classic business name step) → Business.
  const pickCompany = (choice: CompanyChoice) => {
    const pick: OnboardingCompany =
      choice.kind === "own"
        ? { name: choice.company.companyName, cin: choice.company.cin_or_llp || undefined }
        : { name: choice.name, record: choice.record };
    leadPickRef.current = pick;
    setLeadPick(pick);
    const saved: LeadCompany =
      choice.kind === "own"
        ? { name: choice.company.companyName, value: choice.company.id }
        : choice.record
          ? { name: choice.record.legalName, value: choice.record.cin }
          : { name: choice.name, value: "0" };
    void flow.handleStepTwoContinue(undefined, saved).then(() => {
      // As the last step does: the thank-you page has the email too.
      const address = email.trim().toLowerCase();
      if (!emailInPopup || !address) return;
      setCurrentClient((client: typeof currentClient) => ({ ...client, email: client?.email || address }));
      if (!currentClient?.email) purchase.handleStep1Change("email", { target: { value: address } });
    });
  };

  // Lead flow: the email, asked on the last step (the customer's to type).
  const askEmail = lead && !isEmailFieldHide;
  const [email, setEmail] = useState("");
  const emailError =
    !email.trim() ? (isEmailOptional ? null : content.emailOnRisk.error) : validateEmail(email) ? null : content.emailOnRisk.error;
  const emailBlocked = askEmail && questions.last && !!emailError;
  const emailInput = (props?: Pick<ProfileFieldProps, "size" | "onSubmit">) => (
    <ProfileField
      field={{ key: "email", label: content.emailOnRisk.label, mandatory: !isEmailOptional, control: "text", placeholder: content.emailOnRisk.placeholder, inputMode: "email" }}
      value={email}
      error={emailError}
      help={content.emailOnRisk.help}
      onChange={setEmail}
      {...props}
    />
  );
  const emailField = askEmail && questions.last && emailInput();
  // Just above the coverage question when that ends the form, as in the design; otherwise after the questions.
  const beforeCoverage = emailField && questions.coverage ? { questionId: String(questions.coverage.id), content: emailField } : null;
  // Saved on the user, through the company save as the classic business name step sends it (the site
  // keeps it only when the customer has no email yet). Not awaited: the quotes don't wait on it.
  const saveEmail = () => {
    const address = email.trim().toLowerCase();
    const saved = savedCompany.current;
    if (!askEmail || !address || !saved?.id) return;
    setCurrentClient({ ...currentClient, email: currentClient?.email || address });
    // Checkout copied the buyer's details when the user and company were saved, before this email.
    if (!currentClient?.email) purchase.handleStep1Change("email", { target: { value: address } });
    void saveUserCompany({
      name: formData.name.trim(),
      email: address,
      mobile: formData.phoneNumber,
      companyId: saved.id,
      companyName: saved.companyName,
      productId: currentProduct?.id,
      leadId,
    }).catch(() => {});
  };
  // A product with no questions ends on the company popup, so the email is asked there and goes with the company
  // save, as the classic form sends it. `hasQuestions` is undefined until the question list is in.
  const hasQuestions = useHasQuestions(currentProduct?.id);
  const emailInPopup = askEmail && hasQuestions === false;
  // Filled in when it's known, for a signed-in customer only: anyone else hasn't verified the number yet.
  const knownEmail: string | undefined = emailInPopup && flow.isStepTwoActive && readToken() ? currentClient?.email : undefined;
  useEffect(() => {
    if (knownEmail) setEmail((typed) => typed || knownEmail);
  }, [knownEmail]);
  useEffect(() => {
    if (emailInPopup && formData.emailAddress !== email) flow.setField("emailAddress", email);
  });
  const continueBlocked = questions.missing || holds.size > 0 || dno.waiting || emailBlocked;
  const submitQuestions = () => {
    if (continueBlocked) return;
    // More of this section on the next screen: it's saved from its last one.
    if (questions.next()) return;
    if (questions.last && lead) {
      saveEmail();
      // The number is verified on the quotes page, before the quotes show (the classic page does its own).
      if (newQuotesPage) markPhoneCheck();
    }
    questionsSubmit.current?.();
  };

  const riskReady = !!riskForm && riskComplete(riskForm.questions, riskAnswers);
  const leaveRisk = (to: Screen) => {
    if (riskForm) saveRiskAnswers(riskForm.product, savedCompany.current?.id ?? "", riskAnswers);
    setScreen(to);
  };
  const submitRisk = () => {
    if (riskReady) leaveRisk("questions");
  };

  const fields = content.profileFields.filter((f) => !(isEmailFieldHide && f.key === "email"));
  const errorOf = (f: QuoteModalField): string | null => {
    const key = FLOW_FIELD[f.key];
    return key ? flow.isValidation(key, formData[key]) || null : null;
  };
  const profileComplete = fields.every((f) => !errorOf(f));
  const otpReady = formData.otp.length === 6;

  const submitProfile = () => {
    if (!profileComplete || flow.loading) return;
    // Signed in with this number already: straight to the company.
    if (flow.isStepTwoActive && formData.phoneNumber === currentClient?.mobile) {
      flow.handleStepTwoContinue(undefined, leadCompany(company, currentClient));
      return;
    }
    flow.setStepTwoActive(false);
    flow.setStepOneActive(true);
    saveOnVerify.current = true;
    flow.postData();
  };
  const submitOtp = () => {
    if (!otpReady || flow.loading) return;
    // The lead flow asks for the company after the code (in the popup).
    saveOnVerify.current = !lead;
    flow.handleContinue();
  };
  const backToProfile = () => {
    flow.setField("otp", "");
    // The lead flow's number is in the hero: back there to correct it.
    if (lead) {
      postedContact.current = undefined;
      onClose();
      return;
    }
    flow.setStepTwoActive(false);
    flow.setStepOneActive(true);
    setScreen("profile");
  };

  const otpError = flow.wrongOtp ? flow.otpError : flow.errors.otp;
  // The company popup isn't a modal step: the modal opens on Business once the company is saved.
  const views: Record<Exclude<Screen, "company">, Pick<QuoteModalProps, "step" | "body" | "footer" | "onBack">> = {
    profile: {
      step: 0,
      body: (
        <>
          {/* Honeypot: hidden from users; autofill bots fill it in. */}
          <input
            className={styles.honeypot}
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden
            value={formData.website}
            onChange={(e) => flow.setField("website", e.target.value)}
          />
          {fields.map((f) =>
            f.key === "name" ? (
              <ProfileField
                key={f.key}
                field={f}
                value={company.name}
                status="userFilled"
                readOnly
                help={company.record ? content.mcaNameHelp : undefined}
              />
            ) : (
              <ProfileField
                key={f.key}
                field={{ ...f, mandatory: f.key === "email" ? !isEmailOptional : f.mandatory }}
                value={f.key === "phone" ? formatPhone(formData.phoneNumber) : formData[FLOW_FIELD[f.key]]}
                error={errorOf(f)}
                onChange={(v) => flow.setField(FLOW_FIELD[f.key], f.key === "phone" ? v.replace(/\D/g, "") : v)}
                onSubmit={submitProfile}
              />
            ),
          )}
        </>
      ),
      footer: {
        label: content.continueLabel,
        disabled: !profileComplete,
        blockedTip: content.submitBlocked.fields,
        busy: flow.loading,
        onClick: submitProfile,
      },
    },
    risk: {
      step: 1,
      onBack: () => leaveRisk(startScreen),
      body: riskForm && (
        <div className={styles.questions}>
          <RiskStep
            questions={riskForm.questions}
            answers={riskAnswers}
            onAnswer={(key, value) => setRiskAnswers((was) => ({ ...was, [key]: value }))}
            onSubmit={submitRisk}
          />
        </div>
      ),
      footer: {
        label: content.continueLabel,
        disabled: !riskReady,
        blockedTip: content.submitBlocked.fields,
        onClick: submitRisk,
      },
    },
    questions: {
      // The product's own steps (Profile is step 0, then Risk where there is one).
      step: (riskForm ? 2 : 1) + questions.step,
      onBack: () => questions.back() || questionsBack.current?.(),
      body: (
        <QuestionsBridgeContext.Provider value={bridge}>
          <L1PrefillContext.Provider value={research ? prefillView : null}>
          <SumInsuredPredictionContext.Provider value={prediction}>
            {/* Question types without a custom control (fire, machinery, file) keep their classic look. */}
            <div className={styles.questions} data-email-after={(!beforeCoverage && !!emailField) || undefined}>
              <L1HoldContext.Provider value={hold}>
              <L1BeforeCoverageContext.Provider value={beforeCoverage}>
              <L1QuestionForm
                setShowL1Question={showQuestions}
                showBadge={showBadge}
                showPaperBadge={!showBadge}
                enableMixpanelTracking
                askQuotePageSections
                Layout={QuestionsLayout}
                controls={L1_CONTROLS}
              />
              </L1BeforeCoverageContext.Provider>
              </L1HoldContext.Provider>
              {!beforeCoverage && emailField}
            </div>
          </SumInsuredPredictionContext.Provider>
          </L1PrefillContext.Provider>
        </QuestionsBridgeContext.Provider>
      ),
      // The L1 form draws no button of its own here; this one submits it.
      footer: {
        label: questions.last ? content.ctaLabel : content.continueLabel,
        tone: questions.last ? "secondary" : "primary",
        disabled: l1State.disabled || continueBlocked,
        blockedTip: dno.waiting ? content.submitBlocked.researching : content.submitBlocked.fields,
        busy: l1State.loading,
        onClick: submitQuestions,
      },
    },
  };

  return (
    <>
      <QuoteModal
        open={open && screen !== "company"}
        onClose={onClose}
        // No underwriting engine for the product: the panel is a plain guide (no research claims).
        content={modalContent}
        research={research}
        // A product without Netra (the design's WC): no engine panel beside the form.
        engine={features.enginePanel}
        companyName={company.name}
        backdrop={<QuotesBackdrop preview={content.quotesPreview} tabs={features.detailsTabs} assist={features.chat} />}
        {...views[screen === "company" ? (riskForm ? "risk" : "questions") : screen]}
        screen={screen}
        profileComplete={lead || profileComplete}
        // Keep the Business research animation running until the company's records are in.
        researching={screen === "questions" && dno.waiting}
        // Only once the lookup has finished: without the company's records there was nothing to assess.
        assessed={!dnoProduct || dno.waiting || !!dno.prefill}
        // The lead flow starts on Business, and nothing dismisses it before the quotes page (‹ steps back).
        firstStep={lead ? 1 : 0}
        dismissible={!lead}
      />
      {lead && companyPopup && companySearch && (
        <CompanyPopup
          // Opens once the question list is in, so the email never appears late (it has loaded with the page).
          open={open && screen === "company" && !otpOpen && hasQuestions !== undefined}
          content={companyPopup}
          search={companySearch}
          companies={ownCompanies}
          // The lead is still being saved (its answer says whether they're a returning customer).
          saving={!flow.isStepTwoActive}
          busy={flow.loading}
          email={emailInPopup ? { field: (onSubmit) => emailInput({ size: "lg", onSubmit }), ready: !emailError } : undefined}
          // Back to the hero; the lead stays saved (changed details are saved again on the next open).
          onBack={onClose}
          onContinue={pickCompany}
        />
      )}
      <PhoneOtpModal
        open={otpOpen}
        onClose={backToProfile}
        content={login}
        flow={{
          step: "otp",
          phone: formData.phoneNumber,
          setPhone: () => {},
          phoneReady: true,
          sendOtp: () => {},
          otp: formData.otp,
          setOtp: (v) => flow.setField("otp", v.replace(/\D/g, "").slice(0, 6)),
          otpError: otpError || undefined,
          verifyOtp: submitOtp,
          // Back to Profile to correct the number.
          editNumber: backToProfile,
          // The site's lead form has no resend: a corrected number sends again.
          canResend: false,
          resendOtp: () => {},
          loading: flow.loading,
        }}
      />
    </>
  );
}

interface ProfileFieldProps {
  field: QuoteModalField;
  value: string;
  status?: FieldStatus;
  error?: string | null;
  readOnly?: boolean;
  help?: string;
  size?: InteractiveInputProps["size"];
  onChange?: (value: string) => void;
  onSubmit?: () => void;
}

/** Profile field: neutral while typing, shows its error on blur, green when valid. */
function ProfileField({
  field,
  value,
  status,
  error = null,
  readOnly = false,
  help,
  size,
  onChange,
  onSubmit,
}: ProfileFieldProps) {
  const [touched, setTouched] = useState(value !== "");
  const shown = touched ? error : null;
  return (
    <div data-field={field.key}>
      <InteractiveInput
        size={size}
        label={field.label}
        mandatory={field.mandatory}
        name={field.key}
        value={value}
        onChange={onChange}
        readOnly={readOnly}
        clearable={!readOnly}
        prefix={field.prefix}
        placeholder={field.placeholder}
        inputMode={field.inputMode}
        status={status ?? (shown ? "error" : value && !error ? "success" : "empty")}
        helpText={shown ?? help}
        helpTone={shown ? "error" : help ? "neutral" : undefined}
        helpAlign={help && readOnly && !shown ? "end" : "start"}
        showHelp
        onFocus={() => !error && setTouched(false)}
        onBlur={() => setTouched(true)}
        onSubmit={onSubmit}
        // Email "@gmail.com" suggestion (Tab or → accepts it).
        completions={readOnly ? undefined : completionsFor(field.key, {})}
      />
    </div>
  );
}

