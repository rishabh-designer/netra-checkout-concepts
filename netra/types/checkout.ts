
export type CheckoutStepId = "billing" | "verification" | "review";

/** Named validators for form fields. */
export type CheckoutValidator = "phone" | "email" | "pincode" | "gstin" | "pan";

export interface CheckoutSummaryContent {
  title: string;
  immediateLabel: string;
  productLines: [string, string];
  productIconSrc: string;
  priceTitle: string;
  /** Labels for the toggle that shows/hides the price details. */
  detailsShowLabel: string;
  detailsHideLabel: string;
  premiumLabel: string;
  gstLabel: string;
  stampDutyLabel: string;
  totalLabel: string;
  /** The cover amount's line (D&O, E&O, CGL), when an amount is known. */
  limitLabel: string;
  insurerInfoLabel: string;
  /** Tooltips for the tags and the insurer info icon (`{insurer}` is filled in). */
  tips: { immediate: string; insurer: string };
}

export interface CheckoutContent {
  header: { logoSrc: string; logoAlt: string; supportLabel: string; supportIconSrc: string; cautionIconSrc: string; kolamSrc: string };
  /** Page title (all steps) and the back link to the quotes. */
  title: string;
  backLabel: string;
  /** Back link after the first step; `{step}` is the previous step's label ("Back to Billing"). */
  backToStepLabel: string;
  /** Mobile pinned footer: price label and the summary toggle. */
  footer: { totalLabel: string; showSummaryLabel: string; hideSummaryLabel: string };
  stepperAriaLabel: string;
  summary: CheckoutSummaryContent;
  /** The site's disclaimer; `links` turns the phone number and email address in it into links. */
  disclaimer: { title: string; toggleLabel: string; paragraphs: string[]; links: Record<string, string> };
  success: CheckoutSuccessContent;
  /** Shown over the summary until Pay ("Preparing Checkout"). */
  preparingLabel: string;
  /** Screen-reader note while the checkout's skeleton holds, on arrival. */
  loadingLabel: string;
  saveLabel: string;
  ctaBlocked: { fields: string; consent: string };
  stepperLabels: Record<CheckoutStepId, string>;
  /** The step after checkout (Policy Issuance), never reached here. */
  stepperFinal: { label: string; tip: string };
  stepperUpcomingTip: string;
  otherPersonLabel: string;
  steps: {
    billing: CheckoutStepCopy;
    verification: CheckoutStepCopy & { companyTitle: string };
    /** Workmen's Compensation's Project Details. */
    project: CheckoutStepCopy & {
      /** `{business}` is the onboarding's type of business. */
      businessLine: string;
      workersLabel: string;
      workersPlaceholder: string;
      workersRequired: string;
      salaryLabel: string;
      salaryPlaceholder: string;
      salaryRequired: string;
      salaryMin: string;
      workerTypeLabel: string;
      natureOfWorkLabel: string;
      /** `{label}` is the field's label. */
      selectPlaceholder: string;
      riskTitle: string;
      allIndiaLabel: string;
      riskAddressLabel: string;
      riskAddressPlaceholder: string;
      riskAddressRequired: string;
      riskStateLabel: string;
      riskCityLabel: string;
      riskPincodeLabel: string;
      stateFirst: string;
      cityFirst: string;
      coversTitle: string;
    };
    review: CheckoutStepCopy & {
      sectionTitles: { billing: string; verification: string };
      editLabel: string;
      /** Tooltip on Billing's disabled Edit Details. */
      lockedEditTip: string;
      uploadedLabel: string;
      consentText: string;
      /** `{price}` is the total. */
      payLabel: string;
      payNowLabel: string;
      requestLabel: string;
    };
  };
  upload: CheckoutUploadContent;
  drawer: { saveLabel: string; closeLabel: string };
}

export interface CheckoutStepCopy {
  banner: string;
  sectionTitle: string;
}

export interface CheckoutUploadContent {
  hint: string;
  successTitle: string;
  successBody: string;
  failureTitle: string;
  tooLarge: string;
  wrongType: string;
  cancelLabel: string;
  retryLabel: string;
  disabledTitle: string;
  disabledBody: string;
  busyTitle: string;
  /** The number fields' placeholder while the GST certificate is read. */
  readingLabel: string;
  /** The number fields' note before the GST certificate is uploaded. */
  gstFirst: string;
}

/** A next step on the success page. `{…}` tokens in `body` are filled in and highlighted. */
export interface SuccessTimelineRow {
  title: string;
  /** Optional text under the title. */
  body?: string;
}

/** A "BimaNetra Suggests" product card. */
export interface SuccessSuggestion {
  name: string;
  body: string;
  iconSrc: string;
  immediate?: boolean;
  /** Product landing page for Get a Quote. */
  href: string;
  /** NetraBot reaction (animation key) played on hover. */
  botReaction?: string;
}

/** Copy for the success page shown after payment. */
/** A payment status other than paid: what replaces the paid copy and the Relationship Manager card. */
export interface PaymentStatusContent {
  badgeAlt: string;
  /** `{name}`: the buyer's first name. */
  headline: string;
  /** Under the amount: `{date}`. */
  paidLabel: string;
  /** In place of the RM card: what's happening, then what happens next. */
  note: { title: string; body: string; footer: string };
}

export interface CheckoutSuccessContent {
  /** Greeting headline; `{name}` is the buyer's first name. */
  headline: string;
  /** Shown once the mandate is e-signed. `{riskHeld}` and `{dashboard}` are links; `lead` is bold.
   *  `{issueDate}` is `issueWorkingDays` working days after payment (DD/MM/YYYY). */
  /** `bodyNoLetter`: for a product without a Risk Held Letter. */
  upNext: { lead: string; body: string; bodyNoLetter: string; riskHeld: string; dashboard: string; issueWorkingDays: number };
  badgeAlt: string;
  /** Policy start, end and period. */
  stats: {
    startLabel: string;
    endLabel: string;
    periodLabel: string;
    /** Shown when the insurer hasn't given a date or period yet (never guessed). */
    pendingValue?: string;
  };
  /** Journey step pills, in order (Due Diligence only while the mandate is unsigned). */
  stepLabels: [string, string, string, string, string];
  /** Next-step labels: the action now, an optional one also ready now, and after `{days}` working days. */
  next: { now: string; ready?: string; after: string };
  /** The next action once the mandate is given: the Risk Held Letter. */
  riskHeldStep: SuccessTimelineRow;
  /** `{mandate}` in `mandate.body` is replaced with the underlined `link` phrase. */
  mandate: SuccessTimelineRow & { link: string };
  issuance: SuccessTimelineRow;
  signLabel: string;
  /** Shown instead of Due Diligence once the Mandate Letter is e-signed. */
  riskHeldLabel: string;
  /** A scored quote's pill: "{count} Key Features". */
  keyLinesLabel: string;
  /** Header action when the mandate is already signed. */
  dashboardLabel: string;
  viewPolicyLabel: string;
  /** Tooltip on View Policy Copy before the policy is issued. */
  viewPolicyPendingTip: string;
  /** Tooltip on the Risk Held Letter action until the insurer shares it. */
  riskHeldPendingTip?: string;
  /** Tax invoice button in the paid Purchase Summary. */
  invoiceLabel: string;
  /** Text beside the Sign Mandate Letter button at the bottom. */
  nextUp: string;
  /** Hides the bottom Next Up bar. */
  hideNextUp?: boolean;
  /** Toast after Sign Mandate Letter; `{email}` is where the letter was sent. */
  mandateToast: { title: string; description: string };
  /** Paid label on the summary card; `{date}` is the payment date. */
  paidLabel: string;
  coveragesLabel: string;
  personalizedLabel: string;
  /** `body` is optional (unused for now). */
  rm: { eyebrow: string; name: string; photoSrc: string; body?: string; phone: string; phoneHref: string; phoneIconSrc: string };
  /** Payment pending: no next action (no Retry Payment for now: a retry could charge twice). */
  pending: PaymentStatusContent;
  /** Payment failed: one next action, Speak to an Expert. */
  failure: PaymentStatusContent & { expert: SuccessTimelineRow & { label: string } };
  suggestions: { title: string; ctaLabel: string; immediateLabel: string; immediateTip: string; items: SuccessSuggestion[] };
  /** Screen-reader note while the page loads. */
  loadingLabel: string;
}

