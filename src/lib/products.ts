import { mockProducts } from "@/mocks/products";
import type { FlowCaseId } from "@/lib/cases";

/**
 * The product dimension. Every product page (landing, quotes, checkout, …)
 * lives under its product's base path and asks the api getters for that
 * product's content; D&O ("do") is the default everywhere, so code that
 * doesn't pass a product keeps behaving exactly as before.
 */
export type ProductId = "do" | "wc" | "fire" | "car" | "ear" | "cpm" | "flop" | "mbd" | "mlop" | "office" | "marine" | "pl" | "crime" | "eo" | "cgl";

export const PRODUCT_IDS: ProductId[] = ["do", "wc", "fire", "car", "ear", "cpm", "flop", "mbd", "mlop", "office", "marine", "pl", "crime", "eo", "cgl"];
export const DEFAULT_PRODUCT: ProductId = "do";

/**
 * What of BimaNetra (the research engine) a product shows. Components read
 * these, never the product id. D&O has everything on.
 */
export interface ProductFeatures {
  /** BimaNetra's personalisation: the landing's "Personalise my quote"
   *  banner and its Know More popup. */
  netra: boolean;
  /** Off: the quotes page is unscored (no Personalised Quote or Coverage
   *  Match), even where the onboarding researched the business. */
  personalisedQuote?: boolean;
  /** Ask NetraBot: the feed's Ask Netra box and the chat drawer. */
  chat: boolean;
  /** The Customised Risk Report (View Risk Report and its route). */
  riskReport: boolean;
  /** The quotes page's welcome popup (the score, or NetraBot for Case C). */
  scoreIntro: boolean;
  /** Insurers price online. Off (Engineering): the verified number leads
   *  straight to the thank-you page, and an expert sends the quotes. */
  instantQuotes: boolean;
  /** Your Details' Score | Profile tab strip; off, it's Profile alone. */
  detailsTabs: boolean;
  /** The quote card's price-bar detail: a flow answer by key (the label is
   *  the feed's sumInsuredLabel), and its value when there's no answer. */
  cardMeta: { key: string; fallback?: string; sum?: readonly string[] };
}

/** A product's cases (their URL slugs are case-<id>). */
export interface ProductCases {
  ids: FlowCaseId[];
  /** The existing customer, found by their phone number. */
  existing: FlowCaseId;
  /** Every new customer's case. None: the typed company name picks one
   *  (D&O's A, B or C, by quoteModal.caseMatches). */
  newCustomer?: FlowCaseId;
}

export interface Product {
  id: ProductId;
  /** The product's root route, e.g. "/workmens-compensation-insurance". */
  basePath: string;
  /** Full display name, e.g. "Workmen's Compensation Insurance". */
  name: string;
  /** Short display name, e.g. "WC". */
  short: string;
  metaTitle: string;
  metaDescription: string;
  features: ProductFeatures;
  cases: ProductCases;
}

const BASE_PATHS: Record<ProductId, string> = {
  do: "/directors-and-officers-insurance",
  wc: "/workmens-compensation-insurance",
  fire: "/fire-insurance",
  car: "/contractors-all-risk-insurance",
  ear: "/erection-all-risk-insurance",
  cpm: "/contractors-plant-and-machinery-insurance",
  flop: "/fire-loss-of-profit-insurance",
  mbd: "/machinery-breakdown-insurance",
  mlop: "/machinery-loss-of-profit-insurance",
  office: "/office-package-insurance",
  marine: "/marine-insurance",
  pl: "/product-liability-insurance",
  crime: "/commercial-crime-insurance",
  eo: "/professional-indemnity-insurance",
  cgl: "/general-liability-insurance",
};

/** D&O: Cases A to C by the company name, D by the number. Workmen's
 *  Compensation (no Netra, nothing to tell companies apart by): E for
 *  every new customer, F for the existing one. Fire (no Netra either): G
 *  new, H existing. Engineering (no instant quotes): CAR I/J, EAR K/L,
 *  CPM M/N. Property, likewise: FLOP O/P, MBD Q/R, MLOP S/T, Office U/V. Marine W/X,
 *  Product Liability Y/Z, Crime AA/AB. E&O and CGL research the business,
 *  so they take D&O's A to D. */
const CASES: Record<ProductId, ProductCases> = {
  do: { ids: ["A", "B", "C", "D"], existing: "D" },
  wc: { ids: ["E", "F"], existing: "F", newCustomer: "E" },
  fire: { ids: ["G", "H"], existing: "H", newCustomer: "G" },
  car: { ids: ["I", "J"], existing: "J", newCustomer: "I" },
  ear: { ids: ["K", "L"], existing: "L", newCustomer: "K" },
  cpm: { ids: ["M", "N"], existing: "N", newCustomer: "M" },
  flop: { ids: ["O", "P"], existing: "P", newCustomer: "O" },
  mbd: { ids: ["Q", "R"], existing: "R", newCustomer: "Q" },
  mlop: { ids: ["S", "T"], existing: "T", newCustomer: "S" },
  office: { ids: ["U", "V"], existing: "V", newCustomer: "U" },
  marine: { ids: ["W", "X"], existing: "X", newCustomer: "W" },
  pl: { ids: ["Y", "Z"], existing: "Z", newCustomer: "Y" },
  crime: { ids: ["AA", "AB"], existing: "AB", newCustomer: "AA" },
  eo: { ids: ["A", "B", "C", "D"], existing: "D" },
  cgl: { ids: ["A", "B", "C", "D"], existing: "D" },
};

export const PRODUCTS: Record<ProductId, Product> = {
  do: { id: "do", basePath: BASE_PATHS.do, cases: CASES.do, ...mockProducts.do },
  wc: { id: "wc", basePath: BASE_PATHS.wc, cases: CASES.wc, ...mockProducts.wc },
  fire: { id: "fire", basePath: BASE_PATHS.fire, cases: CASES.fire, ...mockProducts.fire },
  car: { id: "car", basePath: BASE_PATHS.car, cases: CASES.car, ...mockProducts.car },
  ear: { id: "ear", basePath: BASE_PATHS.ear, cases: CASES.ear, ...mockProducts.ear },
  cpm: { id: "cpm", basePath: BASE_PATHS.cpm, cases: CASES.cpm, ...mockProducts.cpm },
  flop: { id: "flop", basePath: BASE_PATHS.flop, cases: CASES.flop, ...mockProducts.flop },
  mbd: { id: "mbd", basePath: BASE_PATHS.mbd, cases: CASES.mbd, ...mockProducts.mbd },
  mlop: { id: "mlop", basePath: BASE_PATHS.mlop, cases: CASES.mlop, ...mockProducts.mlop },
  office: { id: "office", basePath: BASE_PATHS.office, cases: CASES.office, ...mockProducts.office },
  marine: { id: "marine", basePath: BASE_PATHS.marine, cases: CASES.marine, ...mockProducts.marine },
  pl: { id: "pl", basePath: BASE_PATHS.pl, cases: CASES.pl, ...mockProducts.pl },
  crime: { id: "crime", basePath: BASE_PATHS.crime, cases: CASES.crime, ...mockProducts.crime },
  eo: { id: "eo", basePath: BASE_PATHS.eo, cases: CASES.eo, ...mockProducts.eo },
  cgl: { id: "cgl", basePath: BASE_PATHS.cgl, cases: CASES.cgl, ...mockProducts.cgl },
};

export const getProduct = (id: ProductId = DEFAULT_PRODUCT): Product => PRODUCTS[id];

/** The product a path sits under; anything else (/, /netrabot…) is D&O. */
export function productFromPath(pathname: string | null | undefined): ProductId {
  const path = pathname ?? "";
  for (const id of PRODUCT_IDS) {
    const base = BASE_PATHS[id];
    if (path === base || path.startsWith(`${base}/`) || path.startsWith(`${base}?`) || path.startsWith(`${base}#`)) return id;
  }
  return DEFAULT_PRODUCT;
}

/** A link inside a product: productHref("wc", "/case-b/quotes"). */
export const productHref = (id: ProductId, path = "") => `${BASE_PATHS[id]}${path}`;

/** Case pages' links: the quotes page of one case slug ("case-b"). */
export const quotesHref = (id: ProductId, caseSlug: string) => productHref(id, `/${caseSlug}/quotes`);

/** Any product base path at the start of a link, followed by /, ?, # or the end. */
const ANY_BASE = new RegExp(`^(${PRODUCT_IDS.map((id) => BASE_PATHS[id]).join("|")})(?=[/?#]|$)`);

/** Moves a product link onto another product's base path (other links pass through). */
export function rebaseHref(href: string, id: ProductId): string {
  return href.replace(ANY_BASE, BASE_PATHS[id]);
}

/** D&O's base path anywhere in a string (mock hrefs), for the content rewrite. */
const DO_BASE_ANYWHERE = new RegExp(`${BASE_PATHS.do.replace(/[/-]/g, "\\$&")}(?=[/?#"']|$)`, "g");

/** Rewrites every D&O base path inside a string onto the product's base. */
export function rebaseString(value: string, id: ProductId): string {
  return id === "do" ? value : value.replace(DO_BASE_ANYWHERE, BASE_PATHS[id]);
}

/**
 * A sessionStorage key for one product's state: D&O keeps the plain key (so
 * flows saved before products existed still load), others get a suffix.
 */
export const productStorageKey = (key: string, id: ProductId) => (id === DEFAULT_PRODUCT ? key : `${key}.${id}`);

/** The product of the current page, outside React (sessionStorage helpers). */
export function currentProduct(): ProductId {
  return typeof window === "undefined" ? DEFAULT_PRODUCT : productFromPath(window.location.pathname);
}
