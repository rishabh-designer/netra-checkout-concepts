import { rebaseString, type ProductId } from "@/lib/products";

/**
 * Product content overlays. Each api getter keeps D&O's mock as the base and
 * builds another product's content as that base plus an overlay from
 * src/mocks/<product>/<name>.ts.
 *
 * An overlay is either
 *  - a DeepPartial of the content: objects merge key by key, while arrays
 *    (and tuples) are replaced whole, so a breadcrumb or a list of steps is
 *    always restated in full; or
 *  - a function (base) => content, for edits a partial can't express
 *    (e.g. one paragraph inside a list: map over base and return new content).
 *    `replaceExact` helps there: it swaps whole string values listed in a map.
 *
 * Before the overlay applies, every D&O base path in any string is moved onto
 * the product's base path, so hrefs stay inside the product. No other text is
 * changed automatically: product wording comes only from the overlays.
 */

/** Optional at every depth; arrays and tuples stay whole (they're replaced, not merged). */
export type DeepPartial<T> = T extends readonly unknown[]
  ? T
  : T extends (...args: never[]) => unknown
    ? T
    : T extends object
      ? { [K in keyof T]?: DeepPartial<T[K]> }
      : T;

export type ContentOverlay<T> = DeepPartial<T> | ((base: T) => T);

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v) && Object.getPrototypeOf(v) === Object.prototype;

/** Deep-merges `patch` over `base`: objects merge, arrays and primitives replace, undefined is skipped. */
export function deepMerge<T>(base: T, patch: DeepPartial<T> | undefined): T {
  if (patch === undefined) return base;
  if (!isPlainObject(base) || !isPlainObject(patch)) return patch as T;
  const out: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(patch)) {
    if (v === undefined) continue;
    out[k] = deepMerge(out[k], v as DeepPartial<unknown>);
  }
  return out as T;
}

/** A copy of `value` with every string passed through `fn` (arrays and plain objects walked). */
export function mapStrings<T>(value: T, fn: (s: string) => string): T {
  if (typeof value === "string") return fn(value) as T;
  if (Array.isArray(value)) return value.map((v) => mapStrings(v, fn)) as T;
  if (isPlainObject(value)) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) out[k] = mapStrings(v, fn);
    return out as T;
  }
  return value;
}

/** Swaps whole string values (exact matches only, never substrings), anywhere in `value`. */
export function replaceExact<T>(value: T, map: Record<string, string>): T {
  return mapStrings(value, (s) => (Object.prototype.hasOwnProperty.call(map, s) ? map[s] : s));
}

export function applyOverlay<T>(base: T, overlay: ContentOverlay<T> | undefined): T {
  if (overlay === undefined) return base;
  return typeof overlay === "function" ? (overlay as (b: T) => T)(base) : deepMerge(base, overlay);
}

/** Overlays for every product but D&O (D&O is the base). */
export type ProductOverlays<T> = Partial<Record<Exclude<ProductId, "do">, ContentOverlay<T>>>;

const cache = new WeakMap<object, WeakMap<object, unknown>>();

/**
 * One product's content: D&O's base as is, or (for another product) the base
 * with its hrefs moved to the product's base path and its overlay applied.
 * Built once per base and overlay (keyed on the overlay too, so an edited
 * overlay module rebuilds in dev).
 */
export function contentFor<T extends object>(product: ProductId, base: T, overlays: ProductOverlays<T>): T {
  if (product === "do") return base;
  const overlay = overlays[product];
  const key: object = (overlay as object | undefined) ?? overlays;
  let byOverlay = cache.get(base);
  if (!byOverlay) cache.set(base, (byOverlay = new WeakMap()));
  if (byOverlay.has(key)) return byOverlay.get(key) as T;
  const rebased = mapStrings(base, (s) => rebaseString(s, product));
  const built = applyOverlay(rebased, overlay);
  byOverlay.set(key, built);
  return built;
}
