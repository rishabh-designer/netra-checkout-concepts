/**
 * Decides which visitors get the new BimaNetra UI on the site's real URLs.
 *
 * NEXT_PUBLIC_NETRA_UI (read at build time):
 *   off      classic UI only. Production default.
 *   preview  classic by default; ?netra_ui=1 opts a browser in, ?netra_ui=0 out
 *            (saved in a cookie). Development default.
 *   on       new UI by default; ?netra_ui=0 still switches a browser back to classic.
 *
 * middleware.js rewrites swapped URLs to the matching page under /netra-ui, so the
 * visible URL doesn't change. Two lists:
 *   NETRA_FORM_ROUTES  product pages with the new form UI (hero, company popup, onboarding);
 *                      UI only: each product's own questions and APIs. Every product now.
 *   NETRA_LIVE_ROUTES  products whose whole journey is new (quotes, checkout, thank-you,
 *                      payment status). The rest hand off to the classic quotes page, which
 *                      verifies the number (OTP) as before.
 */
import { PRODUCT_ROUTE_BY_SHORT_NAME } from "@/config/productRoutes";

export type NetraUiMode = "off" | "preview" | "on";

export const NETRA_UI_COOKIE = "netra_ui";
export const NETRA_UI_PARAM = "netra_ui";
/** Where the new pages live; middleware.js refuses direct requests to it. */
export const NETRA_UI_PREFIX = "/netra-ui";

export function netraUiMode(): NetraUiMode {
  const mode = process.env.NEXT_PUBLIC_NETRA_UI;
  if (mode === "off" || mode === "preview" || mode === "on") return mode;
  return process.env.NODE_ENV === "development" ? "preview" : "off";
}

/** Whether a visitor with this cookie value gets the new UI. */
export function isNetraUiOn(cookie: string | undefined): boolean {
  const mode = netraUiMode();
  if (mode === "off") return false;
  if (cookie === "1") return true;
  if (cookie === "0") return false;
  return mode === "on";
}

const trim = (path: string) => path.replace(/^\/+|\/+$/g, "");

/** Products whose whole journey is on the new UI (quotes, checkout, thank-you, payment status),
 *  by route segment. Their product page must be in NETRA_FORM_ROUTES too. */
export const NETRA_LIVE_ROUTES: string[] = [
  "directors-and-officers-insurance",
  "workmens-compensation-insurance",
  "fire-and-burglary-insurance",
  // The design's other products (23 Dec): Product Liability and Crime get quotes on dev; the rest end on the
  // thank-you page (an expert sends the quotes).
  "product-liability-insurance",
  "commercial-crime-insurance",
  "contractor-all-risk-policy",
  "erection-all-risk-insurance",
  "contractor-plant-and-machinery-insurance",
  "fire-loss-of-profit-insurance-policy",
  "machinery-breakdown-insurance",
  "machinery-loss-of-profit-insurance",
  "office-package-insurance",
  "marine-insurance",
  // 30 Dec: BimaNetra comes later for Professional Indemnity (E&O) and CGL (see lib/live/product-ui.ts); Cyber has none.
  "professional-indemnity-insurance",
  "errors-and-omissions-insurance",
  "general-liability-insurance",
  "cyber-insurance",
];

/** Whether a product (StateContext's currentProduct) is on the new UI. */
export function isNetraProduct(product: { shortName?: string } | null | undefined): boolean {
  const route = product?.shortName ? (PRODUCT_ROUTE_BY_SHORT_NAME as Record<string, string>)[product.shortName] : undefined;
  return !!route && NETRA_LIVE_ROUTES.includes(trim(route));
}

/** Every product landing page with a new page, by route segment ("cyber-insurance"). */
export const NETRA_PRODUCT_ROUTES: string[] = Array.from(
  new Set([...Object.values(PRODUCT_ROUTE_BY_SHORT_NAME).map(trim), "errors-and-omissions-insurance"]),
);

/**
 * Product pages with the new form UI, by route segment: every product. To keep one classic,
 * replace this with an explicit list (and keep middleware.js's matcher in step).
 */
export const NETRA_FORM_ROUTES: string[] = NETRA_PRODUCT_ROUTES;

/** Flow pages: real route → new page. These pages fall back to the classic UI for products not on the new UI. */
const FLOW_ROUTES: Record<string, string> = {
  quotes: `${NETRA_UI_PREFIX}/quotes/`,
  "quotes/purchase-flow": `${NETRA_UI_PREFIX}/checkout/`,
  // The D&O company report, opened in its own tab from the quotes page (new UI only).
  "quotes/risk-report": `${NETRA_UI_PREFIX}/risk-report/`,
  "thank-you": `${NETRA_UI_PREFIX}/thank-you/`,
  "payment-status": `${NETRA_UI_PREFIX}/payment-status/`,
};

/** The new page that replaces a real URL's page, or null when the URL is not swapped. */
export function netraUiTarget(pathname: string): string | null {
  const route = trim(pathname);
  if (FLOW_ROUTES[route]) return FLOW_ROUTES[route];
  if (NETRA_FORM_ROUTES.includes(route) && NETRA_PRODUCT_ROUTES.includes(route)) return `${NETRA_UI_PREFIX}/product/${route}/`;
  return null;
}
