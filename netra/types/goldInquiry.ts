import type { BreadcrumbItem } from "./productPage";

export interface GoldInquiryContact {
  label: string;
  href: string;
  iconSrc: string;
  primary?: boolean;
}

/** Page shown after "Unlock Price", while an expert calls to finish the Gold Quote. */
export interface GoldInquiryContent {
  headerCtaLabel: string;
  expertHref: string;
  backLabel: string;
  /** Back to the product page, when there are no quotes to go back to (an expert sends them). */
  backHomeLabel: string;
  breadcrumb: BreadcrumbItem[];
  title: string;
  intro: string;
  steps: string[];
  tickSrc: string;
  questions: { text: string; email: string };
  inquiry: {
    title: string;
    ctaLabel: string;
    policyLabel: string;
    policyValue: string;
    sumInsuredLabel: string;
  };
  /** `title` contains a {total} placeholder. */
  otherQuotes: { title: string; prevLabel: string; nextLabel: string };
  needHelp: {
    title: string;
    subtitle: string;
    avatarsSrc: string;
    avatarsAlt: string;
    contacts: GoldInquiryContact[];
  };
  /** Copy for an offline insurer's quote request. `{insurer}` is replaced with its name. */
  quoteRequest: {
    breadcrumbCurrent: string;
    title: string;
    steps: string[];
    /** For a priced insurer not yet buyable online. Uses `{insurer}` and `{price}`. */
    pricedSteps: string[];
    /** No insurer chosen: no insurer prices this online, and our experts ask them. */
    expertSteps: string[];
    priceLabel: string;
    inquiryTitle: string;
    /** Replaces Speak to an Expert for priced requests. */
    paymentLinkLabel: string;
    insurerLabel: string;
    statusLabel: string;
    statusValue: string;
  };
  rate: {
    title: string;
    subtitle: string;
    badgeSrc: string;
    options: string[];
    submitLabel: string;
    submitBlockedTip: string;
    thanks: string;
  };
}
