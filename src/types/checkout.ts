import type { DoCaseId } from "@/lib/cases";
import type { AmountWords } from "@/lib/utils";

/** D&O's checkout steps. */
export type DoCheckoutStepId = "billing" | "verification" | "review";

/** Workmen's Compensation's checkout steps (`paths.steps`). */
export type WcStepId = "primary" | "project" | "company" | "kyc" | "review";
/** WC's form steps (every step but Review). */
export type WcFormStep = Exclude<WcStepId, "review">;
/** Which WC checkout runs, from the buy popup's answers: a company (not a
 *  sole proprietor), a sole proprietor without a GST certificate, or one
 *  with it (a trade name). */
export type WcPathId = "company" | "proprietor" | "tradeGst";

/** Any product's checkout step (one URL each). */
export type CheckoutStepId = DoCheckoutStepId | WcStepId;

/** The form sections: Billing, and the two that make up Verification (KYC
 *  first, then Company). */
export type CheckoutSection = "billing" | "company" | "kyc";

/** What a form helper takes: a section, or the Verification step (KYC +
 *  Company together). */
export type CheckoutFormPart = CheckoutSection | "verification";

/** A D&O form part or a WC form step. */
export type CheckoutPart = CheckoutFormPart | WcFormStep;

/** How a field's status reads before the user touches it. */
export type CheckoutFieldStatus = "verified" | "success" | "fuzzy" | "userFilled" | "empty";

/** Named validators (see lib/checkout.ts). */
export type CheckoutValidator = "phone" | "email" | "pincode" | "gstin" | "pan" | "date" | "percent";

/** Shown only while another field holds `equals` (or, without it, any value). */
export interface CheckoutShowIf {
  key: string;
  equals?: string;
}

/** One checkout input. `value` is the per-case default; `seedFrom` pulls a live
 *  value from the lead flow instead ("companyName" or a flow field key). */
export interface CheckoutField {
  key: string;
  label: string;
  /** Label on the Review page (defaults to `label`). */
  reviewLabel?: string;
  mandatory?: boolean;
  control: "text" | "select" | "textarea";
  value?: string;
  seedFrom?: string;
  status: CheckoutFieldStatus;
  placeholder?: string;
  prefix?: string;
  options?: string[];
  inputMode?: "text" | "numeric" | "email" | "tel";
  maxLength?: number;
  validate?: CheckoutValidator;
  /** Uppercase as the user types (GSTIN, PAN). */
  upper?: boolean;
  /** Stays put when "Buy in Another Person's Name" is on (the company is
   *  still the one being insured). */
  keepForOtherPerson?: boolean;
  /** Shown but not editable (greyed): the company name on Billing. */
  locked?: boolean;
  /** A rupee amount: digits only, Indian grouping as they type, and the
   *  amount in words under the field ("Rupees 800 Crore"). */
  amountWords?: AmountWords;
  /** Digits only (a count). */
  digits?: boolean;
  /** Shown (and required) only while another field's value matches. */
  showIf?: CheckoutShowIf;
  /** A dependent select: its options are `paths.options[optionsFrom]` for
   *  the parent's value, and it stays locked until the parent is picked. */
  dependsOn?: { key: string; optionsFrom: string };
  /** Locked until this other field has a value (Risk State waits for the
   *  Risk Address). Unlike dependsOn, editing that field clears nothing. */
  lockedUntil?: string;
  /** Emptied when this other field changes (a document number when the
   *  document type does). */
  clearsWith?: string;
}

/** A document upload (KYC). The stored value is the uploaded file's name. */
export interface CheckoutUpload {
  key: string;
  label: string;
  reviewLabel: string;
  title: string;
  /** File types the picker takes (default: images and PDF). */
  accept?: string;
  showIf?: CheckoutShowIf;
  /** Removed when this field changes (a document's scans when the
   *  document type does). */
  clearsWith?: string;
}

/** A titled group of a WC step's fields (Project Details' Worker Details
 *  and Risk Location). The first group sits under the step's own title. */
export interface WcFieldGroup {
  /** Omitted on the first group (the step's section title heads it). */
  title?: string;
  /** A read-only line under the title: `{key}` tokens are filled from the
   *  flow ("Type of Business: {business}"). */
  subline?: string;
  /** Field keys, in order. */
  keys: string[];
  /** Of `keys`, the ones that share one three-column row, after the rest
   *  (Pincode, Risk State, Risk City). */
  trio?: string[];
  /** A switch on the title row that sets a field between two values (Risk
   *  Location: on = All India Coverage, off = Specific Location). */
  toggle?: { key: string; label: string; on: string; off: string };
}

/** One WC checkout step for one path. Labels may carry `{token}`s
 *  (`paths.tokens`) filled from another field's value ("{doc} Number"). */
export interface WcStepContent extends CheckoutStepChrome {
  /** The step's section title on Review. */
  reviewTitle: string;
  fields: CheckoutField[];
  uploads?: CheckoutUpload[];
  groups?: WcFieldGroup[];
  /** A line over the uploads (shown with them). */
  uploadsHint?: string;
  /** One row: the upload first, the fields it fills beside it. */
  uploadsBeside?: boolean;
}

/** Workmen's Compensation's checkout: five steps, three paths. */
export interface WcCheckoutContent {
  steps: WcStepId[];
  stepperLabels: Record<WcStepId, string>;
  byPath: Record<WcPathId, Record<WcFormStep, WcStepContent>>;
  /** `{token}` → the field key whose value fills it ({ doc: "docType" }). */
  tokens: Record<string, string>;
  /** Dependent selects' options, by list, then by the parent's value. */
  options: Record<string, Record<string, string[]>>;
  /** The existing customer's details on file (Case F): field values show
   *  verified, upload keys hold the document already with us. */
  existing?: { values: Record<string, string>; files: Record<string, string> };
}

export interface CheckoutUploadCopy {
  hint: string;
  successTitle: string;
  /** `{file}` is replaced with the file name. */
  successBody: string;
  failureTitle: string;
  tooLarge: string;
  wrongType: string;
  cancelLabel: string;
  retryLabel: string;
  disabledTitle: string;
  disabledBody: string;
  /** Auto-fetched from the MCA (Case A's KYC): title, body (`{file}`), and
   *  the button that swaps in the customer's own file. */
  fetchedTitle: string;
  fetchedBody: string;
  fetchedAction: string;
  /** Largest accepted file, in bytes. */
  maxBytes: number;
}

/** Shared chrome of a form step. */
export interface CheckoutStepChrome {
  title: string;
  banner: string;
  sectionTitle: string;
  /** "Buy in Another Person's Name": live on Billing, faded on Review, hidden elsewhere. */
  otherPerson: "live" | "faded" | "hidden";
}

export interface CheckoutReviewContent extends CheckoutStepChrome {
  sectionTitles: Record<"billing" | "verification", string>;
  editLabel: string;
  /** Tooltip on Billing's disabled Edit Details. */
  lockedEditTip: string;
  uploadedLabel: string;
  consentText: string;
  /** Final CTA: immediate purchases pay, priced quotes request. */
  payLabel: string;
  /** Mobile: the footer shows the price beside the CTA. */
  payNowLabel: string;
  requestLabel: string;
}

export interface CheckoutSummaryContent {
  title: string;
  immediateLabel: string;
  /** Pill on the Gold Quote's summary (in place of Immediate Purchase). */
  productLines: [string, string];
  productIconSrc: string;
  priceTitle: string;
  /** Paid: the one chevron's labels, opening and closing the details. */
  detailsShowLabel: string;
  detailsHideLabel: string;
  premiumLabel: string;
  gstLabel: string;
  totalLabel: string;
  /** GST rate as a fraction (0.18). */
  gstRate: number;
  /** false: the quote's price is the premium, GST goes on top (WC, as on
   *  the live site). Default true: the price is the GST-inclusive total. */
  priceIncludesGst?: boolean;
  insurerInfoLabel: string;
  /** Tooltips: the tags and the insurer info mark (`{insurer}` filled in). */
  tips: { immediate: string; insurer: string };
}

export interface CheckoutContent {
  header: { logoSrc: string; logoAlt: string; supportLabel: string; supportIconSrc: string; cautionIconSrc: string; kolamSrc: string };
  /** Page title (every step) and the back chip to the quotes. */
  title: string;
  backLabel: string;
  /** The back chip after the first step: `{step}` is the previous step's
   *  stepper label ("Back to Billing"). */
  backToStepLabel: string;
  /** Agent Progress above the summary: runs from checkout's first step until
   *  the final CTA is pressed. */
  preparingLabel: string;
  /** Screen-reader note while the checkout's skeleton holds, on arrival. */
  loadingLabel: string;
  /** Mobile: the pinned footer (Figma 734:35259 / 734:34798): the final
   *  price's label beside the CTA, and the toggle that opens the summary. */
  footer: { totalLabel: string; showSummaryLabel: string; hideSummaryLabel: string };
  /** Step CTA (Billing, Verification). */
  saveLabel: string;
  /** Tooltips on the greyed step CTA: why it can't be pressed yet. */
  ctaBlocked: { fields: string; consent: string };
  stepperLabels: Record<DoCheckoutStepId, string>;
  /** The journey's last step, after checkout (Policy Issuance): never
   *  reached here, it says a few small tasks follow payment. */
  stepperFinal: { label: string; tip: string };
  /** Tooltip on steps not reached yet. */
  stepperUpcomingTip: string;
  stepperAriaLabel: string;
  otherPersonLabel: string;
  steps: {
    billing: CheckoutStepChrome & { fields: CheckoutField[] };
    /** KYC + Company on one step: its title, banner and first section title;
     *  `mandate` adds the broker-mandate tick by the CTA (the cases listed). */
    verification: CheckoutStepChrome & { mandate?: CheckoutMandateContent };
    /** Company Registration Details (Verification's second section), per
     *  flow case: an existing customer (D) has its own, already on file. */
    company: CheckoutStepChrome & { cases: Record<DoCaseId, CheckoutField[]> };
    kyc: CheckoutStepChrome & {
      uploads: CheckoutUpload[];
      cases: Record<DoCaseId, CheckoutField[]>;
      /** Documents already on hand, by upload key: fetched from the MCA
       *  (Case A) or on file for an existing customer (D). */
      fetched?: Partial<Record<DoCaseId, Record<string, string>>>;
      /** What "OCR" reads off either document (the GST certificate or the
       *  PAN card), by field key, per case: it fills the KYC numbers and the
       *  company details. */
      ocr: Record<DoCaseId, Record<string, string>>;
      /** The help line under a field the OCR filled, by upload key ("Read
       *  from your GST certificate"). */
      ocrNotes: Record<string, string>;
      /** Placeholder while a document is being read. */
      readingLabel: string;
    };
    review: CheckoutReviewContent;
  };
  upload: CheckoutUploadCopy;
  summary: CheckoutSummaryContent;
  /** `contextual` leads the legal paragraphs: one line per page it's read on. */
  disclaimer: { title: string; toggleLabel: string; contextual: { checkout: string; success: string }; paragraphs: string[] };
  success: CheckoutSuccessContent;
  drawer: { saveLabel: string; closeLabel: string };
  validationMessages: Record<CheckoutValidator, string>;
  /** Buying in another person's name: their email must be at the company's
   *  domain (`{domain}`, from the email on file). */
  companyEmailMessage: string;
  /** [pincode prefix, Place of Incorporation] pairs for the pincode autofill. */
  pincodePlaces: [string, string][];
  /** Lead-flow values used when checkout is opened without a flow (reload / direct URL). */
  fallbackValues: Record<string, string>;
  fallbackCompanyName: string;
  /** Workmen's Compensation only: its own steps and paths in place of
   *  Billing → Verification → Review. */
  paths?: WcCheckoutContent;
}

/** A next step on the success page. `{…}` tokens in `body` are filled
 *  and highlighted by the view. */
export interface SuccessTimelineRow {
  title: string;
  /** Copy under the title; the row shows only its title without it. */
  body?: string;
}

/** A "BimaNetra Suggests" product card. */
export interface SuccessSuggestion {
  name: string;
  body: string;
  iconSrc: string;
  immediate?: boolean;
  /** The NetraBot reaction (an animation key) played when the card is hovered. */
  botReaction?: string;
}

/** A payment status other than paid: what replaces the paid copy and the
 *  Relationship Manager card. */
export interface PaymentStatusContent {
  badgeAlt: string;
  /** `{name}`: the buyer's first name. */
  headline: string;
  /** Under the amount: `{date}`. */
  paidLabel: string;
  /** In place of the RM card: what's happening, then what happens next. */
  note: { title: string; body: string; footer: string };
}

/** Checkout (Success), Figma 670:51168: the end of the journey after Pay. */
export interface CheckoutSuccessContent {
  /** The greeting card's serif headline (692:58159); `{name}` is the buyer's
   *  first name. */
  headline: string;
  /** Under the greeting card's rule, once the mandate is e-Signed:
   *  `{riskHeld}` and `{dashboard}` are links; `lead` opens it, in bold;
   *  `{issueDate}` is `issueWorkingDays` working days after payment (DD/MM/YYYY),
   *  also filled in the Policy Issuance row. */
  upNext: { lead: string; body: string; riskHeld: string; dashboard: string; issueWorkingDays: number };
  badgeAlt: string;
  /** Start, end and period (the premium is in the Purchase Summary). */
  stats: { startLabel: string; endLabel: string; periodLabel: string; periodValue: string };
  /** The journey's pills over the greeting card, in order (Due Diligence
   *  only while the mandate is still to sign). */
  stepLabels: [string, string, string, string, string];
  /** Labels over the next steps: now, and after `{days}` working days. */
  next: { now: string; after: string };
  /** The next action once the mandate is given: the Risk Held Letter. */
  riskHeldStep: SuccessTimelineRow;
  /** `mandate.body`'s `{mandate}`: the underlined phrase. */
  mandate: SuccessTimelineRow & { link: string };
  issuance: SuccessTimelineRow;
  signLabel: string;
  /** The Mandate Letter already e-Signed: Checkout's action in place of Due Diligence. */
  riskHeldLabel: string;
  /** A scored quote's pill: "{count} Key Features". */
  keyLinesLabel: string;
  /** The header action, with the mandate already signed. */
  dashboardLabel: string;
  viewPolicyLabel: string;
  /** Tooltip on View Policy Copy before the policy is issued. */
  viewPolicyPendingTip: string;
  /** The Purchase Summary's paid footer: a small button for the tax invoice. */
  invoiceLabel: string;
  /** Bottom line beside the big Sign Mandate Letter button. */
  nextUp: string;
  /** Hides the bottom Next Up bar (kept for later). */
  hideNextUp?: boolean;
  /** The policy is issued on payment (WC): no "After {days} Working Days"
   *  step, and the letter that opens is the policy itself. */
  policyOnPayment?: boolean;
  /** Sign Mandate Letter: the letter is emailed (`{email}`). */
  mandateToast: { title: string; description: string };
  /** Summary card, once paid: `{date}`. */
  paidLabel: string;
  coveragesLabel: string;
  personalizedLabel: string;
  /** `body`, a line about them, is optional (left out for now). */
  rm: { eyebrow: string; name: string; photoSrc: string; body?: string; phone: string; phoneHref: string; phoneIconSrc: string };
  /** The badge cycles the payment's status (a demo control): its label. */
  statusToggleLabel: string;
  /** Payment pending: no next action; Retry Payment waits out a countdown. */
  pending: PaymentStatusContent & {
    retryLabel: string;
    /** `{time}`: m:ss left. */
    retryInLabel: string;
    retrySeconds: number;
  };
  /** Payment failed: one next action, Speak to an Expert. */
  failure: PaymentStatusContent & { expert: SuccessTimelineRow & { label: string } };
  suggestions: { title: string; ctaLabel: string; immediateLabel: string; immediateTip: string; items: SuccessSuggestion[] };
  /** Screen-reader note while the page loads. */
  loadingLabel: string;
  /** The Risk Held Letter popup (Figma 683:56601): opens `delayMs` after the
   *  page has loaded, on a lightbox, and can't be dismissed; either action
   *  confirms with a toast (`{email}` / `{phone}`) and closes it. */
  riskHeld: {
    title: string;
    /** The opening line, in the primary label colour (same weight): cover has started. */
    lead: string;
    body: string;
    /** The × in the top-right corner. */
    closeLabel: string;
    /** The letter preview, drawn in code (683:56607): its header title, the
     *  line naming the policy (`{company}`), and the back sheet's labels. */
    preview: { title: string; forLabel: string; backEyebrow: string; backTitle: string };
    imageAlt: string;
    downloadLabel: string;
    whatsappLabel: string;
    downloadToast: { title: string; description: string };
    whatsappToast: { title: string; description: string };
    delayMs: number;
  };
}

/** Verification's broker mandate: a consent tick (blue, info) that gates
 *  Save & Continue in the listed cases. */
export interface CheckoutMandateContent {
  cases: DoCaseId[];
  consentText: string;
  /** The link after the tick's text: opens `letter`. */
  viewLabel: string;
  /** The letter preview: `{company}` in the paragraphs and sign-off, `{date}` (DD/MM/YYYY) in `dateLabel`. */
  letter: {
    title: string;
    closeLabel: string;
    dateLabel: string;
    to: string[];
    subject: string;
    paragraphs: string[];
    signOff: string;
    signatory: string;
  };
}
