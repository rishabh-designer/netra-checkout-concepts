import type { CheckoutValidator } from "./checkout";

/** Content types for the product page. All copy comes from /lib/api. */

export interface NavItem {
  label: string;
  hoverLabel: string;
  /** Opens the product list instead of following `href`. */
  hasDropdown?: boolean;
  href: string;
}

export interface NavContent {
  logoSrc: string;
  logoAlt: string;
  items: NavItem[];
  loginLabel: string;
  /** Replaces Login once signed in (links to the dashboard). */
  accountLabel: string;
  login: LoginContent;
}

/** Login popup copy: phone number step, then OTP step. */
export interface LoginContent {
  title: string;
  backLabel: string;
  closeLabel: string;
  prefix: string;
  phoneLabel: string;
  phoneTooltip: string;
  /** Tooltip on Send OTP while the number is incomplete. */
  phoneBlocked: string;
  sendLabel: string;
  otpLabel: string;
  otpTooltip: string;
  otpBlocked: string;
  verifyLabel: string;
  /** Shown under the field on both steps (replaced by any error). */
  note: string;
  /** Shown once a new code can be sent (after 30s). */
  resendLabel: string;
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface ProductTag {
  label: string;
  variant: "success" | "special" | "secondary";
  /** "placeholder" shows a grey square. */
  icon: "placeholder" | "shoppingBag" | "badgeCheck";
}

export interface TrustStat {
  value: string;
  label: string;
}

export interface InsurerLogo {
  src: string;
  alt: string;
  width: number;
}

export interface VideoSource {
  src: string;
  /** MIME type, e.g. "video/webm". */
  type: string;
}

export interface MediaContent {
  /** In order of preference; the browser plays the first it supports. */
  videoSources: VideoSource[];
  stillSrc: string;
  stillAlt: string;
}

export interface CompanySearchContent {
  /** Shown when nothing matched; `{query}` is the typed text. */
  noResultLabel: string;
  /** Shown above the matches. */
  notListedLabel: string;
  /** Shown while the registry search is running. */
  searchingLabel: string;
  /** Link that switches the list to an MCA search request. */
  newCompanyLabel: string;
  recordsLabel: string;
  /** e.g. "Registered As:". */
  registeredLabel: string;
  /** Characters needed before suggestions show. */
  minChars: number;
}

export interface KnowMoreContent {
  title: string;
  intro: string;
  points: { title: string; body: string }[];
  closeLabel: string;
}

export interface LeadFormContent {
  promoBadge: string;
  promoLabel: string;
  promoLinkLabel: string;
  /** "Know More" popup about BimaNetra (placeholder copy for now). */
  knowMore: KnowMoreContent;
  /** Company-first start (kept for products that still use it): the legal name first. */
  companyFlow: { placeholder: string; tooltip: string; emptyError: string };
  /** Default start (the lead flow): the full name and phone number, then the company popup. */
  leadFlow: LeadFlowContent;
  /** The lead flow's company popup, after the hero. */
  companyPopup: CompanyPopupContent;
  /** Company name type-ahead. */
  companySearch: CompanySearchContent;
  ctaLabel: string;
  ctaMeta: string;
  providersHeading: string;
}

/** The hero's name and number (lead flow). */
export interface LeadFlowContent {
  namePlaceholder: string;
  nameTooltip: string;
  nameError: string;
  phonePrefix: string;
  phonePlaceholder: string;
  phoneTooltip: string;
  phoneError: string;
}

/** The company popup: a new customer's legal name (MCA search), or a returning customer's companies. */
export interface CompanyPopupContent {
  backLabel: string;
  closeLabel: string;
  continueLabel: string;
  newCustomer: { title: string; companyLabel: string; companyPlaceholder: string; companyTooltip: string; emptyError: string };
  returning: { title: string; companyLabel: string; companyPlaceholder: string; companyTooltip: string; addLabel: string };
}

/** The lead flow's email, asked on Risk just before the sum insured. */
export interface EmailOnRiskContent {
  label: string;
  placeholder: string;
  help: string;
  error: string;
}

/** The lead flow's phone check on the quotes page ("Before You Insure"). */
export interface PhoneVerifyContent {
  title: string;
  phoneLabel: string;
  phoneTooltip: string;
  otpLabel: string;
  otpTooltip: string;
  sendLabel: string;
  verifyLabel: string;
  /** `{name}` is the customer's first name. */
  body: string;
}

export type QuoteFieldControl = "text" | "select" | "toggle" | "search";

export type QuoteFieldHelpTone = "neutral" | "error" | "success" | "basic";

/** Copy for one onboarding field. */
export interface QuoteModalField {
  key: string;
  label: string;
  mandatory?: boolean;
  control: QuoteFieldControl;
  placeholder?: string;
  /** Fixed text before the input, e.g. "+91". */
  prefix?: string;
  options?: string[];
  /** Options grouped under headers (e.g. Sum Insured: Immediate Purchase, then the rest). */
  optionGroups?: { label: string; options: string[]; tone?: "immediate" }[];
  /** Help text shown under the field. */
  helpText?: string;
  helpTone?: QuoteFieldHelpTone;
  infoTooltip?: string;
  /** Format check, run on blur and before continuing. */
  validate?: CheckoutValidator;
  inputMode?: "text" | "numeric" | "email" | "tel";
}

/** Badge shown while the step is personalised, then once it's done. */
export interface QuotePersonalize {
  pendingLabel: string;
  doneLabel: string;
  skipLabel: string;
}

/** One form step in the modal (Profile → Business → Risk). */
export interface QuoteStep {
  key: string;
  title: string;
  fields: QuoteModalField[];
  personalize?: QuotePersonalize;
}

/** One left-panel task, in the same order as `steps`. */
export interface EngineTask {
  activeLabel: string;
  /** Shown once the step's inputs are complete (Profile only). */
  readyLabel?: string;
  /** Shown when it's the user's turn to act. */
  waitingLabel?: string;
  /** Shown instead of waitingLabel when the research found nothing to fill in. */
  unassessedLabel?: string;
  doneLabel: string;
  /** Whether the step runs the research scan. */
  hasSearch: boolean;
  /** Scan animation titles, one per sweep. */
  scanLines?: string[];
}

/** Left-panel research engine. */
export interface IntelligenceEngine {
  /** `{company}` is replaced with the typed company name. */
  messageTemplate: string;
  /** Heading per form step, in the same order as `steps`. */
  headingLabels: string[];
  progressLabel: string;
  scan: { note: string; doneTitle: string; doneNote: string };
  tasks: EngineTask[];
}

export interface QuoteModalContent {
  /** Help under the company name when it came from MCA. */
  mcaNameHelp: string;
  /** The lead flow's email, asked on Risk just before the sum insured. */
  emailOnRisk: EmailOnRiskContent;
  /** The panel for products the underwriting engine doesn't cover yet: a guide, no research claims. */
  engineGuide: IntelligenceEngine;
  steps: QuoteStep[];
  engine: IntelligenceEngine;
  /** CTA on every step except the last (which shows `ctaLabel`). */
  continueLabel: string;
  /** Tooltips explaining why the CTA is disabled. */
  submitBlocked: { researching: string; fields: string };
  /** Error messages for fields with a `validate` rule. */
  validationMessages: Partial<Record<CheckoutValidator, string>>;
  /** Stepper labels; the last ("Quotes") has no form. */
  stepperLabels: string[];
  ctaLabel: string;
}

/** Copy for the single-column "Focus" landing hero. */
export interface FocusHeroContent {
  eyebrow: string;
  plpIconSrc: string;
  /** Each cover amount with its starting price. */
  coverOptions: { cover: string; price: string }[];
  /** Must be one of coverOptions. */
  defaultCover: string;
  /** e.g. "Cover" in "₹25 Lakh Cover". */
  coverSuffix: string;
  /** `{cover}` and `{price}` are replaced with the chosen cover and its price. */
  priceTemplate: string;
  coverPickerLabel: string;
  /** Hide the cover picker; the price uses defaultCover. */
  hideCover?: boolean;
  /** Rotated in the coverage chip. */
  coveredChips: string[];
  coveredIconSrc: string;
  privacyLine: string;
}

export interface ProductPageContent {
  nav: NavContent;
  breadcrumbs: BreadcrumbItem[];
  tags: ProductTag[];
  title: string;
  subtitle: string;
  stats: TrustStat[];
  media: MediaContent;
  leadForm: LeadFormContent;
  quoteModal: QuoteModalContent;
  tickerPhrases: string[];
  flourishSrc: string;
  focusHero: FocusHeroContent;
}
