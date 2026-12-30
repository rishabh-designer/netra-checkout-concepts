/**
 * Maps the site's quote API data to quote cards. Cards carry only `id`;
 * actions look up the raw quote by it.
 */
import { formatInr } from "@netra/lib/format";
import type { QuoteCardData, QuoteDetailRow } from "@netra/types/quotesPage";
import { coverRowKey, type InsurerCovers } from "./insurer-covers";

/* API shapes as the classic Quotes page uses them (there is no schema). */
export interface ApiInsurer {
  id: number | string;
  fullName?: string;
  name?: string;
  image?: string;
  leadSchemaName?: string;
  helpText?: string;
  helpTextValue?: string;
  quote_item_uuid?: string;
  /** Set on an unpriced quote item (quotes by uuid): `id` is then the item's id and this is the insurer. */
  insurer?: { id: number };
}
export interface ApiQuote {
  quote_item_uuid?: string;
  premium?: number;
  isImmediatePurchaseAvailable?: boolean;
  /** How well the cover fits the company, 0 to 100 (D&O). */
  coverageMatchPercent?: number;
  helpText?: string;
  helpTextValue?: string;
  starFeatures?: { name: string }[];
  starFeature?: { name: string }[];
  insurer: ApiInsurer;
  /** Netra quotes only: the engine's details for this quote. */
  netra?: { insurerKey?: string; rank?: number; labels?: string[]; coverageMatchPercent?: number | null };
}
interface ApiL1Answer {
  answerId?: unknown;
  answerText?: string | string[];
  question?: {
    section?: number;
    sequence?: number;
    questionLabel?: string;
    prefix?: string;
    enabled?: boolean;
    optionType?: string;
  };
}

export type RawQuote = { kind: "priced"; quote: ApiQuote } | { kind: "unpriced"; insurer: ApiInsurer };


const matchOf = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? Math.min(100, Math.max(0, Math.round(v))) : undefined);
const pricedId = (q: ApiQuote) => q.quote_item_uuid || `insurer-${q.insurer.id}`;
const unpricedId = (i: ApiInsurer) => `request-${i.id}`;

export interface CardOptions {
  productIconSrc?: string;
  /** True for product ids up to 7, as on the classic page. */
  comparable: boolean;
  /** null while loading, or for products without cover groups. */
  covers?: InsurerCovers | null;
  /** Netra quotes: kept in the engine's rank order, never re-sorted. */
  netra?: boolean;
  /** Covers still loading ("pending"), loaded or not asked for because the product has none ("ready"), or the request failed. */
  coversStatus?: "pending" | "ready" | "failed";
}

/** A cover row that says the insurer does not cover it (an empty answer is not one: the row is still a feature). */
const isNotCovered = (body: string) => /^not covered\.?$/i.test(body.trim());

/** An unpriced insurer has features when some row is more than "Not Covered". No rows, or only those, is empty. */
const hasFeatures = (tabs: Record<string, { title: string; body: string }[]> | undefined) =>
  !!tabs && Object.values(tabs).some((items) => items.some((item) => !isNotCovered(item.body)));

/** An insurer's cover tabs have at least one item. */
const hasItems = (tabs: Record<string, { title: string; body: string }[]> | undefined) =>
  !!tabs && Object.values(tabs).some((items) => items.length);

/**
 * Same order as the classic page: Immediate Purchase, other priced quotes, then unpriced insurers. Netra quotes keep
 * the engine's rank order, then the unpriced insurers.
 */
export function toQuoteCards(quotes: ApiQuote[], noQuotes: ApiInsurer[], options: CardOptions) {
  const raw = new Map<string, RawQuote>();
  const priced = options.netra
    ? [...quotes]
    : [...quotes].sort((a, b) => Number(!!b.isImmediatePurchaseAvailable) - Number(!!a.isImmediatePurchaseAvailable));
  const cards: QuoteCardData[] = [];
  for (const q of priced) {
    const id = pricedId(q);
    raw.set(id, { kind: "priced", quote: q });
    const top = (q.starFeatures || q.starFeature || []).map((f) => f.name).filter(Boolean);
    // Missing covers make the popup show its "unavailable" state.
    const tabs = options.covers?.byInsurer.get(String(q.insurer.id));
    cards.push({
      id,
      insurer: q.insurer.fullName || q.insurer.name || "",
      logoSrc: q.insurer.image || "",
      sumInsured: q.helpTextValue || "",
      sumInsuredLabel: q.helpText || undefined,
      productIconSrc: options.productIconSrc,
      immediate: !!q.isImmediatePurchaseAvailable,
      price: typeof q.premium === "number" ? formatInr(q.premium) : undefined,
      premiumInr: typeof q.premium === "number" ? q.premium : undefined,
      comparable: options.comparable && typeof q.premium === "number",
      matchPercent: matchOf(q.netra?.coverageMatchPercent ?? q.coverageMatchPercent),
      coverages: top.length ? top : undefined,
      policy: { top, overview: [], coverages: [], exclusions: [], tabs: tabs ?? {}, compare: tabs && compareValues(tabs) },
      detailsUnavailable: !hasItems(tabs),
    });
  }
  for (const i of noQuotes) {
    const id = unpricedId(i);
    raw.set(id, { kind: "unpriced", insurer: i });
    // The insurer's covers, when the API has them for an insurer that has no price. Once they have loaded (not while
    // pending, so the label doesn't flicker; not after a failure, which says nothing), no covers means no features.
    const tabs = options.covers?.byInsurer.get(String(i.insurer?.id ?? i.id));
    const has = hasFeatures(tabs);
    cards.push({
      id,
      insurer: i.fullName || i.name || "",
      logoSrc: i.image || "",
      sumInsured: i.helpTextValue || "",
      sumInsuredLabel: i.helpText || undefined,
      productIconSrc: options.productIconSrc,
      comparable: false,
      policy: has ? { top: [], overview: [], coverages: [], exclusions: [], tabs: tabs!, compare: compareValues(tabs!) } : undefined,
      detailsUnavailable: !has,
      noFeatures: !has && options.coversStatus === "ready" ? true : undefined,
    });
  }
  return { cards, raw };
}

/** Compare table cells: the insurer's wording per cover row, or the title when there is none. */
function compareValues(tabs: Record<string, { title: string; body: string }[]>): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [tabKey, items] of Object.entries(tabs)) {
    for (const item of items) values[coverRowKey(tabKey, item.title)] = item.body || item.title;
  }
  return values;
}

export const apiObjectOf = (raw: RawQuote): ApiQuote | ApiInsurer => (raw.kind === "priced" ? raw.quote : raw.insurer);

export const insurerIdOf = (raw: RawQuote): number | string =>
  raw.kind === "priced" ? raw.quote.insurer.id : raw.insurer.insurer?.id ?? raw.insurer.id;

function answerOf(item: ApiL1Answer): string {
  const prefix = item.question?.prefix ? `${item.question.prefix} ` : "";
  const { answerText } = item;
  if (Array.isArray(answerText)) {
    const parts = answerText.filter(Boolean);
    return parts.length ? `${item.question?.prefix || ""}${parts.join(", ")}` : "-";
  }
  if (!answerText) return "-";
  let text: string;
  try {
    text = String(JSON.parse(answerText));
  } catch {
    text = answerText;
  }
  // A rupee amount (Fire's Building value: "2000000") in Indian grouping: ₹ 20,00,000.
  return `${prefix}${item.question?.prefix === "₹" && /^\d+$/.test(text) ? Number(text).toLocaleString("en-IN") : text}`;
}

/** L1 answers in the classic page's order. */
export function detailRows(answers: ApiL1Answer[] | undefined): QuoteDetailRow[] {
  return [...(answers || [])]
    .sort((a, b) =>
      (a.question?.section ?? 0) !== (b.question?.section ?? 0)
        ? (a.question?.section ?? 0) - (b.question?.section ?? 0)
        : (a.question?.sequence ?? 0) - (b.question?.sequence ?? 0),
    )
    .filter(
      (item) =>
        (item.answerId || item.answerText) &&
        item.question?.enabled &&
        !["businessLocationName", "subsidiaryName"].includes(item.question?.optionType || ""),
    )
    .map((item) => ({ label: item.question?.questionLabel || "", value: answerOf(item) }));
}
