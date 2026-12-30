import { PRODUCT_ROUTE_BY_SHORT_NAME } from "@/config/productRoutes";

/**
 * How a product's pages look, by product route: BimaNetra's parts, and the design's layout for a product without
 * Netra (the prototype's Workmen's Compensation). Components read these flags, never the route. D&O has all of
 * BimaNetra; every other product has none of it and gets the no-Netra layout, until its switch is on (NETRA_LATER).
 */
export interface ProductUi {
  /** The hero's "Personalise my quote with BimaNetra" banner and its Know More popup. */
  personalise: boolean;
  /** The onboarding's "Intelligence Engine" panel beside the form; off, the form panel alone. */
  enginePanel: boolean;
  /** Ask Netra under the feed's title, and the chat drawer. */
  chat: boolean;
  /** The welcome popup after the skeleton: the score, or NetraBot for a business with no score. */
  intro: boolean;
  /** Your Details' Score | Profile tab strip; off, it's Profile alone. */
  detailsTabs: boolean;
  /** The success page's Risk Held Letter step (D&O's, while its policy is being issued). */
  riskLetter: boolean;
  /** Buy asks the product's L2 questions in the design's drawer ("Just a Few More Details"); off, in the classic
   *  popup. D&O keeps the popup while its L2 design is decided. */
  buyDrawer: boolean;
  /** Checkout's company details: Pincode, Place of Incorporation and Incorporation Date in one row. */
  companyRow: boolean;
  /** Quote cards' Key Features and Coverage Match; off, cards show their Top Coverages. */
  keyFeatures: boolean;
}

const NETRA: ProductUi = { personalise: true, enginePanel: true, chat: true, intro: true, detailsTabs: true, riskLetter: true, buyDrawer: false, companyRow: false, keyFeatures: true };
const NO_NETRA: ProductUi = { personalise: false, enginePanel: false, chat: false, intro: false, detailsTabs: false, riskLetter: false, buyDrawer: true, companyRow: true, keyFeatures: false };

const BY_ROUTE: Readonly<Record<string, ProductUi>> = {
  "directors-and-officers-insurance": NETRA,
};

/**
 * Products whose BimaNetra design exists but whose engine doesn't yet, with their key in
 * NEXT_PUBLIC_NETRA_UI_PRODUCTS (comma-separated, "eo,cgl"; read at build time, none when not set).
 * Only the look: turn one on after the engine covers it (lib/uw/products.ts), or the bot and report have no answers.
 */
const NETRA_LATER: Readonly<Record<string, string>> = {
  "professional-indemnity-insurance": "eo",
  "errors-and-omissions-insurance": "eo",
  "general-liability-insurance": "cgl",
};

function netraUiTurnedOn(route: string): boolean {
  const key = NETRA_LATER[route];
  if (!key) return false;
  return (process.env.NEXT_PUBLIC_NETRA_UI_PRODUCTS ?? "").split(",").some((k) => k.trim().toLowerCase() === key);
}

/**
 * A product's UI by its route or landing href ("/workmens-compensation-insurance/"). No route (the product isn't
 * known yet, e.g. a quote opened from a link): as D&O, the only product that had the new journey before.
 */
export function productUi(route: string | null | undefined): ProductUi {
  const key = (route ?? "").replace(/^\/+|\/+$/g, "");
  if (!key) return NETRA;
  return BY_ROUTE[key] ?? (netraUiTurnedOn(key) ? NETRA : NO_NETRA);
}

/** The UI for StateContext's currentProduct (by its short name); none known yet: as D&O. */
export function productUiFor(product: { shortName?: string } | null | undefined): ProductUi {
  if (!product?.shortName) return NETRA;
  const route = (PRODUCT_ROUTE_BY_SHORT_NAME as Record<string, string>)[product.shortName];
  return route ? productUi(route) : NO_NETRA;
}
