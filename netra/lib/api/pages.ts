/**
 * Static copy for the BimaNetra pages (pages/netra-ui/…), loaded in getStaticProps.
 * Customer data (quotes, checkout, payment) comes from the real APIs via netra/lib/live.
 * Loaders go through lib/api, so moving the copy to a CMS won't affect callers.
 */
import type { GetStaticPropsResult } from "next";
import type { CheckoutContent } from "@netra/types/checkout";
import type { FieldTips } from "@netra/types/fieldTips";
import type { GoldInquiryContent } from "@netra/types/goldInquiry";
import type { QuotesFeedContent, QuotesPageContent, QuotesPreview } from "@netra/types/quotesPage";
import { netraUiMode } from "@netra/lib/ui-flag";
import { netraImage, productMarkSrc } from "@netra/lib/images";
import { getCheckoutContent } from "./checkout";
import { getFieldTips } from "./fieldTips";
import { getGoldInquiryContent } from "./goldInquiry";
import { getQuotesPageContent } from "./quotesPage";
import { getProductPageContent } from "./productPage";
import type { HeroArt, LiveHeroContent } from "@netra/components/features/product-hero/LiveProductHero";
import type { L1QuestionCopy, LiveOnboardingContent } from "@netra/components/features/quote-modal/LiveOnboarding";
import type { InsurerLogo, QuoteModalContent } from "@netra/types/productPage";
import { bkInsurers } from "@/staticData/v3/insurers";

/** getStaticProps result for a BimaNetra page: 404 when the new UI is off (NEXT_PUBLIC_NETRA_UI) or the loader returns nothing. */
export async function staticPage<P extends object>(
  load: () => Promise<P | null>,
  revalidate?: number,
): Promise<GetStaticPropsResult<P>> {
  if (netraUiMode() === "off") return { notFound: true };
  const props = await load();
  return props ? { props, ...(revalidate ? { revalidate } : {}) } : { notFound: true };
}

/** Drops `undefined` fields, which Next can't serialise in getStaticProps props. */
export const toProps = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

export interface NetraShellContent {
  fieldTips: FieldTips;
}

export async function loadShell(): Promise<NetraShellContent> {
  return { fieldTips: await getFieldTips() };
}

export interface QuotesPageProps {
  shell: NetraShellContent;
  content: QuotesPageContent;
}

/** /quotes copy; the quotes themselves load on the client. */
export async function loadQuotesPage(): Promise<QuotesPageProps> {
  const [shell, content] = await Promise.all([loadShell(), getQuotesPageContent()]);
  return toProps({ shell, content });
}

export interface ThankYouPageProps {
  shell: NetraShellContent;
  content: GoldInquiryContent;
  header: QuotesPageContent["header"];
  feed: QuotesFeedContent;
}

/** /thank-you: the Quote Request page (the Gold Inquiry layout). */
export async function loadThankYouPage(): Promise<ThankYouPageProps> {
  const [shell, content, quotes] = await Promise.all([loadShell(), getGoldInquiryContent(), getQuotesPageContent()]);
  return toProps({ shell, content, header: quotes.header, feed: quotes.feed });
}

export interface CheckoutPageProps {
  shell: NetraShellContent;
  content: CheckoutContent;
}

/** /quotes/purchase-flow and /payment-status: the checkout copy. */
export async function loadCheckoutPage(): Promise<CheckoutPageProps> {
  const [shell, content] = await Promise.all([loadShell(), getCheckoutContent()]);
  return toProps({ shell, content });
}

/** What a product page's new hero adds to the classic page's props. */
export interface ProductHeroProps {
  shell: NetraShellContent;
  hero: LiveHeroContent;
}

/** The logos' height in the hero's showcase; the site's insurer images are 55 px tall. */
const LOGO_HEIGHT = 24;
const SHOWCASE_SLOTS = 6;

/** The site's insurer list (the classic hero's "Policy Provided By"), dealt across the showcase's slots. */
function insurerShowcase(): InsurerLogo[][] {
  const slots: InsurerLogo[][] = Array.from({ length: SHOWCASE_SLOTS }, () => []);
  (bkInsurers as { img: string; width: number; height: number; alt: string }[]).forEach((insurer, i) => {
    slots[i % SHOWCASE_SLOTS].push({ src: insurer.img, alt: insurer.alt, width: Math.round((insurer.width * LOGO_HEIGHT * 10) / insurer.height) / 10 });
  });
  return slots;
}

/** Enough of the Quotes page to draw its skeleton behind the quote modal. */
function quotesPreview(quotes: QuotesPageContent): QuotesPreview {
  return { header: quotes.header, rowCount: quotes.detailsPanel.rows.length, cardCount: 6 };
}

/** Copy for the predicted sum insured, taken from the design's Risk step. */
function sumInsuredCopy(qm: QuoteModalContent): LiveOnboardingContent["sumInsured"] {
  const risk = qm.steps[qm.steps.length - 1];
  const field = risk.fields.find((f) => f.key === "coverage");
  return {
    pendingLabel: risk.personalize?.pendingLabel ?? "",
    doneLabel: risk.personalize?.doneLabel ?? "",
    skipLabel: risk.personalize?.skipLabel ?? "",
    helpText: field?.helpText ?? "",
    fetchingLabel: "Approximating…",
    placeholder: field?.placeholder ?? "",
  };
}

/* Maps the site's L1 question schema names to the design's D&O field keys. */
const DESIGN_FIELD: Record<string, string> = {
  mx_Company_Type: "type",
  mx_Industry: "business",
  mx_Annual_Turnover: "turnover",
  mx_Existing_Insurance_Policy: "existingPolicy",
  mx_Claims_History: "claims5y",
  mx_Limit_of_Liability: "coverage",
};

/** D&O question labels, tooltips and order from the design. Yes/No questions get no tooltip;
 *  others fall back to the API's tooltip when the design has none. */
function questionCopy(qm: QuoteModalContent): L1QuestionCopy {
  const fields = qm.steps.slice(1).flatMap((s) => s.fields).map((f, order) => ({ f, order }));
  const copy: L1QuestionCopy = {};
  Object.entries(DESIGN_FIELD).forEach(([schema, key]) => {
    const found = fields.find((x) => x.f.key === key);
    if (!found) return;
    const { f, order } = found;
    const tooltip = f.infoTooltip ?? (f.control === "toggle" ? "" : null);
    copy[schema] = tooltip === null ? { label: f.label, order } : { label: f.label, tooltip, order };
  });
  return copy;
}

function onboardingContent(qm: QuoteModalContent, quotes: QuotesPageContent): LiveOnboardingContent {
  const profile = qm.steps[0].fields;
  return {
    engine: qm.engine,
    stepperLabels: qm.stepperLabels,
    continueLabel: qm.continueLabel,
    ctaLabel: qm.ctaLabel,
    submitBlocked: qm.submitBlocked,
    validationMessages: qm.validationMessages,
    profileFields: profile,
    mcaNameHelp: qm.mcaNameHelp,
    emailOnRisk: qm.emailOnRisk,
    engineGuide: qm.engineGuide,
    quotesPreview: quotesPreview(quotes),
    sumInsured: sumInsuredCopy(qm),
  };
}

/** The large product mark behind the hero (public/bimanetra/media/products), by route. */
const heroMark = (id: string) => netraImage(`media/products/${id}.webp`);
const PRODUCT_MARKS: Record<string, string> = {
  "professional-indemnity-insurance": heroMark("eo"),
  "errors-and-omissions-insurance": heroMark("eo"),
  "general-liability-insurance": heroMark("cgl"),
  "product-liability-insurance": heroMark("pl"),
  "commercial-crime-insurance": heroMark("crime"),
  "workmens-compensation-insurance": heroMark("wc"),
  "fire-and-burglary-insurance": heroMark("fire"),
  "fire-loss-of-profit-insurance-policy": heroMark("flop"),
  "machinery-breakdown-insurance": heroMark("mbd"),
  "machinery-loss-of-profit-insurance": heroMark("mlop"),
  "office-package-insurance": heroMark("office"),
  "contractor-all-risk-policy": heroMark("car"),
  "erection-all-risk-insurance": heroMark("ear"),
  "contractor-plant-and-machinery-insurance": heroMark("cpm"),
  "marine-insurance": heroMark("marine"),
  // The design has no large one: the site's product card image.
  "cyber-insurance": productMarkSrc("cyber"),
};

/** Cover chips for a page whose cover section is written in sentences too long for a chip: the design's, where that page backs them. */
const PRODUCT_CHIPS: Record<string, string[]> = {
  "machinery-breakdown-insurance": [
    "Covers electrical breakdown",
    "Covers mechanical breakdown",
    "Covers short circuits",
    "Covers repair and replacement",
  ],
};

/** The cover's name in Know More, by route. */
const COVER_NAMES: Record<string, string> = {
  "directors-and-officers-insurance": "D&O cover",
  "professional-indemnity-insurance": "Professional Indemnity cover",
  "errors-and-omissions-insurance": "Professional Indemnity cover",
  "general-liability-insurance": "General Liability cover",
};

/** Only the copy the hero uses, to keep each product page's HTML small. */
export async function loadProductHero(): Promise<ProductHeroProps> {
  const [shell, page, quotes] = await Promise.all([loadShell(), getProductPageContent(), getQuotesPageContent()]);
  // A product other than D&O: the same media as D&O until it has its own, and its cover chips from its own page's
  // "What does it cover?" section (no chips without one).
  const pageArt: HeroArt = { media: page.media, coverage: { items: [], iconSrc: page.focusHero.coveredIconSrc }, coverageFromPage: true };
  return toProps({
    shell,
    hero: {
      nav: page.nav,
      providersHeading: page.leadForm.providersHeading,
      providerShowcase: insurerShowcase(),
      tickerPhrases: page.tickerPhrases,
      leadForm: {
        promoBadge: page.leadForm.promoBadge,
        promoLabel: page.leadForm.promoLabel,
        promoLinkLabel: page.leadForm.promoLinkLabel,
        knowMore: page.leadForm.knowMore,
        companyFlow: page.leadForm.companyFlow,
        leadFlow: page.leadForm.leadFlow,
        companyPopup: page.leadForm.companyPopup,
        companySearch: page.leadForm.companySearch,
        ctaLabel: page.leadForm.ctaLabel,
        ctaMeta: page.leadForm.ctaMeta,
        onboarding: onboardingContent(page.quoteModal, quotes),
      },
      questionCopy: { "directors-and-officers-insurance": questionCopy(page.quoteModal) },
      art: {
        "directors-and-officers-insurance": {
          media: page.media,
          flourishSrc: page.flourishSrc,
          coverage: { items: page.focusHero.coveredChips, iconSrc: page.focusHero.coveredIconSrc },
        },
        ...Object.fromEntries(
          Object.entries(PRODUCT_MARKS).map(([route, flourishSrc]) => [
            route,
            PRODUCT_CHIPS[route]
              ? { media: page.media, flourishSrc, coverage: { items: PRODUCT_CHIPS[route], iconSrc: page.focusHero.coveredIconSrc } }
              : { ...pageArt, flourishSrc },
          ]),
        ),
      },
      coverNames: COVER_NAMES,
      // Every other product: its own image from the site behind the page.
      defaultArt: pageArt,
    },
  });
}
