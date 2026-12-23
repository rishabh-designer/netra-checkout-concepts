import type { CheckoutValidator } from "./checkout";
import type { AmountWords } from "@/lib/utils";

/** Shared content types for the product page. All copy flows from /lib/api. */

export interface NavItem {
  label: string;
  hoverLabel: string;
  hasDropdown?: boolean;
  href: string;
}

export interface NavContent {
  logoSrc: string;
  logoAlt: string;
  items: NavItem[];
  loginLabel: string;
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface ProductTag {
  label: string;
  variant: "success" | "special" | "secondary";
  /** Which animated icon fills the tag's icon slot; "placeholder" keeps the grey square. */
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
  /** MIME type, e.g. "video/webm" or "video/mp4". */
  type: string;
}

export interface MediaContent {
  /** Ordered by preference; the browser picks the first it can play. */
  videoSources: VideoSource[];
  stillSrc: string;
  stillAlt: string;
}

export interface CompanySearchContent {
  /** The disabled lead row; `{query}` is what's been typed. */
  noResultLabel: string;
  /** The link in that row: switches the list to an MCA search request. */
  newCompanyLabel: string;
  /** Beside the divider above the matched registry entries. */
  recordsLabel: string;
  /** Beside the divider above the typed name, once "new company" is chosen. */
  requestLabel: string;
  /** Prefix of each record's registered name ("Registered As:"). */
  registeredLabel: string;
  /** Characters typed before suggestions show. */
  minChars: number;
  /** The MCA registry for the prototype: one entry per registered company. */
  companies: {
    /** The name people know it by ("Pepe Jeans Innerwear"). */
    name: string;
    /** As registered with the MCA ("PEPE JEANS INNERFASHION PRIVATE LIMITED"). */
    registered: string;
    /** What picking it fills in: the legal name, in title case. */
    legalName: string;
  }[];
}

/** The modal Get My Quote opens (Figma 894:20648, 894:20939): the phone
 *  number again, then the company. An existing customer picks one of theirs
 *  and confirms its registered entity (895:21298); a new one enters its legal
 *  name. Then the onboarding. */
export interface StartModalContent {
  backLabel: string;
  closeLabel: string;
  phoneLabel: string;
  phoneTooltip: string;
  continueLabel: string;
  /** A new customer (Cases A to C): the legal name, from the MCA search. */
  newCustomer: { title: string; companyLabel: string; companyPlaceholder: string; companyTooltip: string };
  /** An existing customer (Case D): one of their companies, then its entity. */
  returning: {
    title: string;
    companyLabel: string;
    companyPlaceholder: string;
    companyTooltip: string;
    /** The last option under their companies: switches the field to a new
     *  company's legal name (with the MCA search). */
    addLabel: string;
    confirm: {
      title: string;
      intro: string;
      /** Before each entity's number ("CIN: …"). */
      idLabel: string;
    };
  };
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
  /** The "Know More" popup explaining BimaNetra (placeholder until marketing
   *  supplies final copy). */
  knowMore: KnowMoreContent;
  /** The hero field: the customer's phone number, which tells an existing
   *  customer (Case D) from a new one (A to C). */
  inputPlaceholder: string;
  /** Fixed affix before the number ("+91"). */
  inputPrefix: string;
  /** Body copy for the phone field's info-icon tooltip. */
  inputTooltip: string;
  /** Help-row error under the phone field when Get My Quote is pressed
   *  without a full number. */
  phoneError: string;
  /** Demo shortcut: clicking the phone field's info icon cycles through
   *  these numbers, one per case; clearing the field resets the cycle. A new
   *  customer's number names its demo company (one of `demoNames`), which
   *  the start modal's company info icon fills first. */
  demoPhones?: { phone: string; company?: string; name?: string }[];
  /** The default onboarding (the lead flow): the hero asks for the full name
   *  and the phone number, then the company popup opens. */
  leadFlow: { namePlaceholder: string; nameTooltip: string; nameError: string; phonePlaceholder: string };
  /** The modal Get My Quote opens, before the onboarding. */
  start: StartModalContent;
  /** The company-first onboarding (the default; the logo switches to the
   *  phone first): the hero asks for the legal name, with the MCA
   *  type-ahead, and Get My Quote goes straight into the onboarding. */
  companyFlow: { placeholder: string; tooltip: string; emptyError: string };
  /** Type-ahead under a new customer's company name (in the start modal):
   *  pick the entity before continuing. */
  companySearch: CompanySearchContent;
  /** Demo shortcut: clicking the company field's info icon (start modal)
   *  cycles through these names (one per case, A to C). */
  demoNames?: string[];
  ctaLabel: string;
  ctaMeta: string;
  providersHeading: string;
  /**
   * Each entry is one slot in the logo wall; the slot cycles through its
   * logos (one per "set") with a staggered blur cross-fade.
   */
  providerShowcase: InsurerLogo[][];
}

/** "chips": a wrapping row of single-choice pills. */
export type QuoteFieldControl = "text" | "select" | "toggle" | "search" | "chips" | "addon";
/** verified = Name (purple), success = confirmed/match (green), userFilled =
 *  user-supplied under review (purple, basic ink), fuzzy = web guess (orange),
 *  empty = nothing found (grey placeholder), error = invalid (red). */
export type QuoteFieldStatus =
  | "verified"
  | "success"
  | "userFilled"
  | "fuzzy"
  | "empty"
  | "error";

export type QuoteFieldHelpTone = "neutral" | "error" | "success" | "basic";

export interface QuoteModalField {
  key: string;
  label: string;
  mandatory?: boolean;
  control: QuoteFieldControl;
  /** Filled value (A/B) or "" when empty (C). */
  value: string;
  placeholder?: string;
  /** Fixed, non-editable affix shown before the input (e.g. "+91" on Phone). */
  prefix?: string;
  /** Options for a `select` control — lets Case C be filled in. */
  options?: string[];
  /** The options under group headers (Sum Insured: what's bought on the
   *  spot, within the insurers' delegated authority, then the rest). */
  optionGroups?: { label: string; options: string[]; tone?: "immediate" }[];
  status: QuoteFieldStatus;
  /** The customer's own declaration (Risk's Yes/No questions): never
   *  researched or prefilled, in any case, so it's theirs to answer. */
  declared?: boolean;
  /** Contextual help/disclaimer shown in the reserved help row (see helpTone). */
  helpText?: string;
  helpTone?: QuoteFieldHelpTone;
  /** Hover tooltip on the field's info (i) icon. */
  infoTooltip?: string;
  /** Format rule, checked on blur and before the step can continue. */
  validate?: CheckoutValidator;
  inputMode?: "text" | "numeric" | "email" | "tel";
  maxLength?: number;
  /** Uppercase as typed (PAN). */
  upper?: boolean;
  /** Toggle only: a line under each option, index-aligned to `options`. */
  optionNotes?: string[];
  /** Select only: a filter box atop a long list; `empty` shows when
   *  nothing matches. */
  search?: { placeholder: string; empty: string };
  /** Asked only when another field holds this answer (hidden fields aren't
   *  required). */
  showIf?: { key: string; equals: string };
  /** A rupee amount: digits grouped as typed, read out in words below. */
  amountWords?: AmountWords;
  /** "addon" only (`optional`: an extra cover the customer may skip): the card's line, its picture, and the value key that
   *  records it's switched on ("1"). At least one add-on must be on, and
   *  every one that's on needs its amount. */
  addon?: { body: string; imageSrc: string; onKey: string; amountLabel: string; optional?: boolean };
  /** Numeric text: anything but digits is dropped as typed. */
  digitsOnly?: boolean;
}

export interface QuoteSearchBody {
  cinSentence?: string;
  cinHighlight?: string;
  detailsHeading: string;
  details: string[];
  founderTag?: string;
  /** The source tag's tooltip: the sources it shortens. */
  founderTagTip?: string;
  /** Tooltips for shortened detail lines, by index ("+2" directors). */
  detailTips?: Record<number, string>;
  footer: string;
  /** true = hedged "best guess" styling (Case B). */
  tentative?: boolean;
}

/** One data source the engine checks while it researches. */
export interface QuoteResearchSource {
  label: string;
  /** What it returned: a match, a weak / partial match, or nothing. */
  result: "hit" | "partial" | "miss";
}

export interface QuoteSearchPanel {
  query: string;
  tabs: string[];
  /** null when the probe found nothing (Case C). */
  body: QuoteSearchBody | null;
  emptyNote?: string;
  /** Sources lit up in turn while the engine scans. */
  sources: QuoteResearchSource[];
  /** Closing readout; `{sources}` = sources that returned something,
   *  `{fields}` = fields filled. */
  verdict: string;
}

/** Auto-personalize badge (Insurance case A): "New · Being Personalized" while
 *  the probe runs, then "Personalized!" once resolved. */
export interface QuotePersonalize {
  pendingLabel: string;
  doneLabel: string;
  skipLabel: string;
}

export interface QuoteCase {
  fields: QuoteModalField[];
  search: QuoteSearchPanel;
  personalize?: QuotePersonalize;
  /** Demo shortcut: clicking the step title fills these values (by field key). */
  demoFill?: Record<string, string>;
}

/** One form step in the modal flow (Profile → Business → Risk). */
export interface QuoteStep {
  key: string;
  /** Header title, e.g. "Profile" / "Business" / "Risk". */
  title: string;
  /** Which left-panel search tab reads active on this step (Business = first
   *  "Netra Mode", Insurance = last "News"; "" when the step has no search). */
  activeTab: string;
  /** Data-collection step (Profile): field status reacts to whether each field is
   *  filled, rather than to the resolved A/B/C case. */
  collectMode?: boolean;
  cases: { A: QuoteCase; B: QuoteCase; C: QuoteCase };
}

/** One row of the Intelligence Engine task-runner, index-aligned to `steps`. */
export interface EngineTask {
  /** Label while the task is running/pending (e.g. "Confirm your Insurance"). */
  activeLabel: string;
  /** Optional swap once the step's inputs are complete (Profile only:
   *  "Ready to Confirm Profile"). */
  readyLabel?: string;
  /** Once it's the user's move: Profile from the start, while still
   *  incomplete ("Enter your Profile Details"); Business
   *  and Risk once their research is in ("Business Assessed. Waiting for
   *  Confirmation"). */
  waitingLabel?: string;
  /** Collapsed label once the task is done ("Profile Confirmed"). */
  doneLabel: string;
  /** true = the active task expands the Netra search viz (Business/Insurance);
   *  false = no search body (Profile). */
  hasSearch: boolean;
  /** A researched task's scan titles, one per sweep of the bar, in turn
   *  (one full loop). */
  scanLines?: string[];
}

/** The persistent left-panel "Intelligence Engine" — NetraBot on Profile,
 *  then the 3-task runner. */
export interface IntelligenceEngine {
  /** Engine reply (NetraBot's accessible name, and the beat before the
   *  runner); `{company}` is replaced with the typed company name. */
  messageTemplate: string;
  /** Progress-meter heading per form step (index-aligned to `steps`):
   *  "Getting Started", "Assessing Business", "Assessing Risk". */
  headingLabels: string[];
  /** Agent Progress verb under the result tabs while details load. */
  progressLabel: string;
  /** How a researched step (Business, Risk) shows its work: "scan", the
   *  template animation (`scan`), or "findings", the generated research
   *  (search, sources and typed results from each case's `search`), kept
   *  on hand. */
  researchView: "scan" | "findings";
  /** The scan's shared copy: the line under its title (each task's
   *  `scanLines`), and both once the research is in. */
  scan: { note: string; doneTitle: string; doneNote: string };
  tasks: EngineTask[];
}

/** Case D: a customer BimaKavach already has, found by their phone number.
 *  They run on Case A's research and quotes, with their own details. */
export interface ReturningCustomer {
  /** Their number, digits only. */
  phone: string;
  /** Their contact details, by onboarding field key (fullName, phone, email). */
  profile: Record<string, string>;
  companies: ReturningCompany[];
}

export interface ReturningCompany {
  /** As the customer knows it, in Select your Company. */
  name: string;
  /** The registered entities by that name, to confirm theirs by its CIN. */
  entities: { legalName: string; cin: string }[];
  /** What BimaKavach knows of it, by onboarding field key. */
  values: Record<string, string>;
}

/** Routes a typed company name to a flow case. */
export interface QuoteCaseMatch {
  caseId: "A" | "B" | "C";
  /** Matched trimmed, case-insensitive, whitespace-collapsed. */
  aliases: string[];
  /** Replaces the typed name in the modal + Quotes page (e.g. the legal name). */
  canonicalName?: string;
  /** Tertiary help line under the company name saying it's the MCA legal name. */
  nameHelp?: { text: string };
}

export interface QuoteModalContent {
  /** Typed-name → case routing; unmatched names resolve to Case C. */
  caseMatches: QuoteCaseMatch[];
  /** The existing customer (Case D), found by their phone number. */
  returningCustomer: ReturningCustomer;
  /** The lead flow's onboarding: Profile is skipped (the hero took the name
   *  and number), `dropFields` leave the later steps, and the email moves to
   *  Risk, just before the sum insured, with this help line. */
  leadFlow: { emailHelp: string; dropFields: string[] };
  /** Ordered form steps; `stepIndex` walks these. */
  steps: QuoteStep[];
  /** The left-panel task-runner (index-aligned to `steps`). */
  engine: IntelligenceEngine;
  /** Denominator for the live progress meter — total mandatory questions across
   *  the whole flow (incl. the future Report step). Tune to re-anchor the %. */
  /** CTA on every step but the last (which shows `ctaLabel`). */
  continueLabel: string;
  /** Edit Details (form-only): the title and the save CTA. */
  editTitle: string;
  saveLabel: string;
  /** Tooltips on the greyed CTA: why it can't be pressed yet. */
  submitBlocked: { researching: string; fields: string };
  /** Tooltips on the research source chips, by what each returned. */
  sourceResultTips: Record<QuoteResearchSource["result"], string>;
  /** Error lines for fields with a `validate` rule. */
  validationMessages: Partial<Record<CheckoutValidator, string>>;
  /** Footer-stepper pills — labels only; the last ("Quotes") is a future step
   *  with no form. Earlier than the current step = done/green. */
  stepperLabels: string[];
  ctaLabel: string;
  /** Shown when the terminal "Go to Quotes" CTA is pressed (Quotes page pending). */
  completeToast: { title: string; description: string };
}

/** Copy for the "Focus" landing concept (single-column, offer-led hero). */
export interface FocusHeroContent {
  eyebrow: string;
  /** Product icon between the pills (shown top half, shimmering). */
  plpIconSrc: string;
  /** Headline in two parts: the cover (orange, small, a dropdown) + the
   *  starting price for that cover (purple). */
  coverOptions: { cover: string; price: string }[];
  /** The cover shown first (one of coverOptions). */
  defaultCover: string;
  /** Word after the cover amount ("₹25 Lakh Cover"). */
  coverSuffix: string;
  /** Price line; `{cover}` / `{price}` are swapped for the chosen cover and its price. */
  priceTemplate: string;
  coverPickerLabel: string;
  /** Hide the cover line (and its dropdown); the price keeps defaultCover's. */
  hideCover?: boolean;
  /** What the policy covers — rotated in the chip under the subtitle. */
  coveredChips: string[];
  /** Green tick shared with the Quote Card coverage chips. */
  coveredIconSrc: string;
  /** Reassurance under the CTA. */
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
