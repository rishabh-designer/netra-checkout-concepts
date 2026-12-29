/**
 * What the underwriting engine does for each product, by product route. Products not listed,
 * or not turned on in this build, have none: their onboarding asks the product's own questions
 * with nothing pre-filled, and makes no research claims (no BimaNetra banner, a plain guide
 * instead of the research scan, no predicted sum insured).
 *
 * Products move onto the engine one at a time:
 *   1. add the product here once its partner API and answer mapping exist (prefill and report;
 *      quotes: false while the engine does not price it, so quotes stay on the classic flow);
 *   2. turn it on per environment with NEXT_PUBLIC_NETRA_PRODUCTS, after the gateway's
 *      NETRA_PRODUCTS (same keys) has it on;
 *   3. set quotes: true once the engine prices it.
 */
export interface UwCapability {
  /** The engine product key: /netra/{product}/... on the gateway, /partner/v1/{product}/... on the engine. */
  product: string;
  /** Pre-fills the Business and Risk questions from the company's records (by CIN). */
  prefill: boolean;
  /** Offers the company report on the quotes page. */
  report: boolean;
  /** The engine prices it (Netra quotes). False: quotes come from the classic flow. */
  quotes: boolean;
}

export const UW_PRODUCTS: Readonly<Record<string, UwCapability>> = {
  "directors-and-officers-insurance": { product: "dno", prefill: true, report: true, quotes: true },
};

/** Engine products on when NEXT_PUBLIC_NETRA_PRODUCTS is not set. */
export const DEFAULT_UW_PRODUCTS = "dno";

/**
 * The engine product keys turned on in this build: NEXT_PUBLIC_NETRA_PRODUCTS, comma-separated
 * ("dno,cyber"), read at build time; "dno" when not set, "" for none. The values match the
 * gateway's NETRA_PRODUCTS. Keys no listed product uses are ignored.
 */
export function enabledUwProducts(raw: string | undefined = process.env.NEXT_PUBLIC_NETRA_PRODUCTS): Set<string> {
  const known = new Set(Object.values(UW_PRODUCTS).map((c) => c.product));
  return new Set(
    (raw ?? DEFAULT_UW_PRODUCTS)
      .split(",")
      .map((k) => k.trim().toLowerCase())
      .filter((k) => known.has(k)),
  );
}

/** The engine's capability for a product route ("cyber-insurance"), or null when it has none or it is off. */
export function uwFor(route: string, enabled: Set<string> = enabledUwProducts()): UwCapability | null {
  const capability = UW_PRODUCTS[route.replace(/^\/+|\/+$/g, "")];
  return capability && enabled.has(capability.product) ? capability : null;
}
