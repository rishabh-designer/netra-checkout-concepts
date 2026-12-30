import type { ScoreBand } from "@netra/lib/score-band";
import type { BreadcrumbItem, LoginContent, PhoneVerifyContent } from "./productPage";

export interface QuotesHeaderContent {
  logoSrc: string;
  logoAlt: string;
  ctaLabel: string;
  /** CTA label after it's pressed, for one-shot actions (Send Risk Report). */
  ctaSentLabel?: string;
  /** CTA label while the compare view is open. */
  compareCtaLabel?: string;
}

/** One "Your Details" row. If `key` is set, the user's entered value replaces `value`. */
export interface QuoteDetailRow {
  label: string;
  value: string;
  key?: string;
}

/** The "Ready to Upgrade?" banner, while the score is worked out. `{name}`, `{company}`. */
export interface UpgradeBannerContent {
  title: string;
  body: string;
  percent: number;
  timeLeft: string;
  /** Time-left labels shown at each third of the simulated progress. */
  timeSteps: string[];
}

/** The banner shown once the business is scored: its Report Score. `{name}`, `{company}`. */
export interface UpgradedBannerContent {
  title: string;
  body: string;
  /** Its words while the company report is being prepared, and once it's ready (only then is the business verified). */
  byReport?: Record<ReportState, { title: string; body: string }>;
  /** Button beside the title (D&O: View Risk Report), shown when the page has an action for it. */
  titleCtaLabel?: string;
}

/** The company report (D&O): being prepared, or ready to read. */
export type ReportState = "pending" | "ready";

export interface DetailsPanelContent {
  title: string;
  editLabel: string;
  rows: QuoteDetailRow[];
  upgrade: UpgradeBannerContent;
  upgraded: UpgradedBannerContent;
  /** No score (no public records, or an assisted journey): point the customer to an expert. */
  noRecords: NoRecordsBannerContent;
  /** Profile's legal name row, and the tooltip on its "verified" tick. */
  legalNameLabel: string;
  /** The contact rows (Full Name, Phone Number, Email Address), after the legal name. */
  contactLabels: { name: string; phone: string; email: string };
  /** Edit Details: the left drawer's title, Save button and × label. */
  editDrawer: { title: string; saveLabel: string; savingLabel: string; closeLabel: string };
  /** Used for {company} in banner copy when the name is unknown. */
  companyFallback: string;
  legalNameVerified: string;
  tabs: { score: string; profile: string };
  /** Popup shown once per visit to a scored business. */
  scoreIntro: { hint: string; ctaLabel: string; closeLabel: string };
  /**
   * The welcome for a business with no score (no key features to score against): NetraBot and a
   * chat that plays itself. `{company}`, `{immediate}`, `{count}`, `{cheapest}` and `{sum}` in an
   * answer are filled from the page.
   */
  botIntro: {
    title: string;
    body: string;
    exchanges: { q: string; a: string }[];
    ctaLabel: string;
    closeLabel: string;
    typingLabel: string;
  };
  score: RiskScoreContent;
}

export interface RiskScoreContent {
  label: string;
  /** The score is shown as the label of the highest band whose `min` it reaches. */
  bands: ScoreBand[];
  /** Info tooltip when scored, and when not. */
  info: string;
  mutedInfo: string;
  /** Key coverages then key exclusions, in one list. `{count}` is the number of lines. */
  listTitle: string;
  listGroups: { covered: string; excluded: string };
  /** Shown in place of a score when there is none. */
  unscored: string;
  listLength: number;
}

export interface NoRecordsBannerContent {
  title: string;
  body: string;
  ctaLabel: string;
  /** A tel: link to the experts. */
  ctaHref: string;
}

export interface NeedHelpContent {
  title: string;
  subtitle: string;
  phone: string;
  /** Expert photos, combined into one image. */
  avatarsSrc: string;
  avatarsAlt: string;
}

export interface QuoteCardData {
  /** Backend id (quote_item_uuid, or the insurer id for an unpriced quote). Live actions and React keys use it. */
  id: string;
  insurer: string;
  logoSrc: string;
  sumInsured: string;
  /** Overrides the feed's sumInsuredLabel (e.g. "Limit of Liability"). */
  sumInsuredLabel?: string;
  /** Defaults to the D&O mark. */
  productIconSrc?: string;
  /** Immediate-purchase quotes show first, have a price, and can be compared. */
  immediate?: boolean;
  /** Shown as a price button instead of "Get Quote". */
  price?: string;
  /** Premium in rupees. Use this (not `price`) for sorting and the GST split. */
  premiumInr?: number;
  /** Button label for an unpriced quote, replacing Request Quote (e.g. "Unlock Quote"). */
  ctaLabel?: string;
  /** false/undefined shows "Comparison Unavailable" instead of the compare checkbox. */
  comparable?: boolean;
  /** Policy details not available yet: the features tabs show `FeaturesDrawerContent.unavailable`. */
  detailsUnavailable?: boolean;
  /** No price and no features or policy details came back (once they have loaded): the card says "View Feature" and the
   *  popup says "No Features Available". Quotes with a price never set it: a failed load keeps "try again later". */
  noFeatures?: boolean;
  /** "Top Coverages" chips; not set on unpriced cards. */
  coverages?: string[];
  /** Where the policy covers you (shown as a tag). */
  territory?: QuoteTerritory;
  /** This quote's own policy wording for the details modal; other tabs stay standard. */
  policy?: QuotePolicy;
  /** How many of the business's key lines this quote meets; replaces the coverages chip text. */
  riskFit?: RiskFit;
  /** Coverage Match from the D&O API. Used as is instead of one worked out from `riskFit`. */
  matchPercent?: number;
  /** Tags from the API ("Best Coverage", "Best Value"). */
  badges?: string[];
  /** Show the price with no button: can't be bought online (assisted outcome, or no Immediate Purchase). */
  priceOnly?: boolean;
}

/** How a quote meets a scored business's key lines. */
export interface RiskFit {
  met: number;
  total: number;
  lines: { title: string; kind: "coverage" | "exclusion"; met: boolean }[];
}

export type QuoteTerritory = "worldwide" | "india";

/** One quote's policy wording. `top` lists its top coverage titles (from `coverages`). */
export interface QuotePolicy {
  top: string[];
  overview: FeatureItem[];
  coverages: FeatureItem[];
  exclusions: FeatureItem[];
  /** Compare view values by CompareRow.key. Comparable quotes only. */
  compare?: Record<string, string>;
  /** Live data: the insurer's cover groups by FeatureTab key. Replaces the lists above. */
  tabs?: Record<string, FeatureItem[]>;
}

/** One compare table row. With `source`, the value comes from the quote itself; otherwise
 *  from `policy.compare[key]`, falling back to `CompareViewContent.notIncludedLabel`. */
export interface CompareRow {
  key: string;
  title: string;
  /** Explainer shown when the row is expanded. */
  body?: string;
  source?: "premium" | "sumInsured" | "territory" | "top" | "purchase";
}

export interface CompareSection {
  key: string;
  /** Which tab the section sits under. */
  tab: string;
  title: string;
  tone: FeatureTab["tone"];
  rows: CompareRow[];
}

export interface CompareViewContent {
  title: string;
  backLabel: string;
  /** Empty slot: back to the quotes to pick another. */
  addLabel: string;
  /** `{insurer}` is filled into the remove button's label. */
  removeLabel: string;
  differencesLabel: string;
  expandLabel: string;
  collapseLabel: string;
  notIncludedLabel: string;
  /** Premium cell for a quote without a price. */
  onRequestLabel: string;
  /** How You Buy: a quote bought online, and one an expert finishes. */
  purchaseLabels: { immediate: string; expert: string };
  tabs: { key: string; label: string }[];
  sections: CompareSection[];
}

export interface FeatureItem {
  title: string;
  body: string;
}

/** A features-drawer tab. `tone` picks the marker: covered (tick), excluded (cross), info (dot). */
export interface FeatureTab {
  key: string;
  label: string;
  tone: "covered" | "excluded" | "info";
  items: FeatureItem[];
}

export interface FeaturesDrawerContent {
  /** Screen-reader label (no visible title). */
  title: string;
  closeLabel: string;
  /** Prev/next quote tooltip: "Quote {n} of {total}". */
  pagerTip: string;
  prevQuoteLabel: string;
  nextQuoteLabel: string;
  /** Product name may contain a newline to split it over two lines. */
  productIconSrc: string;
  productName: string;
  /** Territory items per territory tag; quotes without a tag use the tab's default (worldwide). */
  territoryItems: Record<QuoteTerritory, FeatureItem[]>;
  /** Pill on a quote's top coverages. */
  topFeatureLabel: string;
  topFeatureTip: string;
  /** Once scored: pills (and tooltips) on the business's key lines. */
  keyCoverageLabel: string;
  keyExclusionLabel: string;
  keyCoverageTip: string;
  keyExclusionTip: string;
  /** Tab opened first. */
  defaultTab: string;
  tabs: FeatureTab[];
  /** Shown instead of each tab's list when `detailsUnavailable` is set. */
  unavailable: { iconSrc: string; note: string };
  /** A quote with `noFeatures`: inside the summary's grey Key Features box, and instead of `unavailable.note`. */
  noFeaturesLabel: string;
}

/** "all", or an insurer's name. */
export type QuoteFilter = string;
/** "recommended" keeps the API's order (the D&O contract requires it). Price sorts include GST. */
export type QuoteSort = "recommended" | "matchHigh" | "matchLow" | "priceLow" | "priceHigh";

export interface QuotesFeedContent {
  /** Feed title; `{count}` is the number of quotes. */
  availableLabel: string;
  /** Title when there are no quotes. */
  availableNoneLabel: string;
  titleIconSrc: string;
  breadcrumb: BreadcrumbItem[];
  needHelp: NeedHelpContent;
  filterFieldLabel: string;
  sortFieldLabel: string;
  /** `{option}` is the chosen option's label. */
  filterLabel: string;
  /** The "all insurers" option. */
  filterAllLabel: string;
  /** Shown when two or more are picked: `{count}`. */
  filterCountLabel: string;
  filterResetLabel: string;
  filterApplyLabel: string;
  /** Mobile "Sort & Filter" button and sheet. */
  sortFilterLabel: string;
  sortFilterTitle: string;
  sortFilterCloseLabel: string;
  sortLabel: string;
  sortOptions: { id: QuoteSort; label: string }[];
  switchLabel: string;
  noResults: { title: string; body: string; resetLabel: string };
  noQuotes: { title: string; body: string };
  /** Shown above the cards, e.g. when our team will assist with the purchase. */
  notice?: { title: string; body: string };
  featuresDrawer: FeaturesDrawerContent;
  compareLabel: string;
  comparisonUnavailableLabel: string;
  /** Compare bar: `min` to `max` quotes. `{insurer}` is filled into the remove button's label. */
  compareSheet: {
    title: string;
    ctaLabel: string;
    removeLabel: string;
    min: number;
    max: number;
    minTip: string;
  };
  compareView: CompareViewContent;
  getQuoteLabel: string;
  sumInsuredLabel: string;
  immediatePurchaseLabel: string;
  territoryLabels: Record<QuoteTerritory, string>;
  cardTips: { immediate: string; compareOff: string; compareFull: string; territory: Record<QuoteTerritory, string> };
  topCoveragesLabel: string;
  /** Coverages chip on offline quote cards. */
  viewCoveragesLabel: string;
  /** Once scored, for a quote with no key features to count: popup title and card chip. */
  keyFeaturesLabel?: string;
  viewKeyFeaturesLabel?: string;
  /** Card chip on a quote with `noFeatures`. */
  viewFeatureLabel: string;
  /** `{count}` is the number of coverages. */
  coverageCountLabel: string;
  /** Popup title once scored: "{met} Key Features" ({total} also available). */
  riskFitLabel: string;
  /** Card chip once scored: "View {met} Key Features". */
  riskFitChipLabel: string;
  /** Card tag once scored: "Coverage Match: {value}%" (rounded to the nearest 5). */
  coverageMatchLabel: string;
}

/** The Quotes page chat. `{…}` placeholders are filled from the page (quotes, details). */
export interface QuotesChatContent {
  /** The feed's Ask Netra box: button label and auto-typed prompts. */
  askLabel: string;
  askPrompts: string[];
  /** Starter chips when there are no quotes (assisted journey). */
  askSuggestionsNoQuotes?: string[];
  /** Header CTA while the chat is open. */
  closeLabel: string;
  title: string;
  subtitle: string;
  placeholder: string;
  sendLabel: string;
  thinkingLabel: string;
  /** `{company}`, `{count}`. */
  greeting: string;
  /** Greeting when there are no quotes (assisted journey); `{company}`. */
  greetingNoQuotes?: string;
  /** Starter questions; `{a}` and `{b}` take the first two insurers on the page. */
  suggestions: string[];
  /** Put first for a scored business (one with key lines). */
  suggestionsScored?: string[];
  replies: {
    count: string;
    cheapest: string;
    cheapestTied: string;
    price: string;
    priceOffline: string;
    priciest: string;
    immediate: string;
    /** No quote can be bought online. */
    immediateNone: string;
    /** "What kind of coverages do I need?": `{company}`, `{about}`, `{count}`, `{sum}`. */
    needs: string;
    /** Inside `{about}`: "turnover {turnover}". */
    needsTurnover: string;
    offline: string;
    worldwide: string;
    india: string;
    coverages: string;
    exclusions: string;
    compare: string;
    /** Key lines ({count}, {list}), and one insurer against them ({met}, {matched}, {missing}). */
    keyCoverages: string;
    keyExclusions: string;
    keyCoveragesAll: string;
    keyCoveragesSome: string;
    keyCoveragesNone: string;
    keyExclusionsAll: string;
    keyExclusionsSome: string;
    keyExclusionsNone: string;
    /** No key features to match against. */
    keyNone: string;
    /** "Where should I give my attention?" ({total} key features); `attentionCoverages` when there are no key exclusions. */
    attention: string;
    attentionCoverages: string;
    /** Coverage Match: for all quotes ({list}), one quote ({insurer} {pct} {met} {total}), or none yet. */
    match: string;
    matchOne: string;
    matchNone: string;
    sumInsured: string;
    details: string;
    /** `details` when there are no quotes for them yet. */
    detailsNoQuotes: string;
    noRecommend: string;
    /** What the product covers, and the questions (lower case, any part of one) that ask it. */
    whatIsDo: string;
    whatIsTerms: string[];
    claimsBasis: string;
    help: string;
    thanks: string;
    greet: string;
    fallback: string;
    /** Joins list items: ", " and " and ". */
    and: string;
  };
}

/** Mail Quotes' success: a dithered still behind the quotes card and the envelope folder. */
export interface MailQuotesSentContent {
  title: string;
  body: string;
  /** The looping video behind the card; none until it's exported (the poster shows, still). */
  videoSrc?: string;
  posterSrc: string;
  cardSrc: string;
  folderSrc: string;
}

/** Mail Quotes (header CTA): the email checked by OTP once, then the quotes are emailed. */
export interface MailQuotesContent {
  /** The email check, in the phone popup's shape: `phoneLabel` and `phoneTooltip` are the email field's. */
  popup: LoginContent & { emailPlaceholder: string };
  /** Under the email field. `{name}`: the first name. */
  body: string;
  sent: MailQuotesSentContent;
}

/** The "Report Status" button, the design's Notify Me (Score tab, while the company's report is being prepared). */
export interface NotifyReportContent {
  ctaLabel: string;
  title: string;
  /** Under the email field. `{name}`: the first name. */
  body: string;
  /** The first step. Nothing is sent yet (there's no API to notify), so it must not say so. */
  waiting: { title: string; body: string };
  /** In place of `waiting` if the report arrives while the popup is open. */
  ready?: { title: string; body: string };
  dismissLabel: string;
  sendToMailLabel: string;
}

/** "Before You Insure". */
export interface QuotesPhoneVerifyContent extends PhoneVerifyContent {
  /** In place of `body` for a product not bought online (Immediate Purchase off): quotes may not follow. */
  expertBody: string;
}

export interface QuotesPageContent {
  mailQuotes: MailQuotesContent;
  notifyReport: NotifyReportContent;
  /** "Welcome Back" popup that verifies the number before quotes load. */
  login: LoginContent;
  /** The lead flow's check before quotes show ("Before You Insure"): the same popup, its own words. */
  phoneVerify: QuotesPhoneVerifyContent;
  header: QuotesHeaderContent;
  detailsPanel: DetailsPanelContent;
  feed: QuotesFeedContent;
  chat: QuotesChatContent;
}

/** What the landing page needs to draw the Quotes skeleton behind the quote modal. */
export interface QuotesPreview {
  header: QuotesHeaderContent;
  /** Number of Your Details rows. */
  rowCount: number;
  cardCount: number;
}
