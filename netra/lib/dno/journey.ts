/**
 * Netra journeys seen in this tab (sessionStorage), by company, so the quotes page can open the
 * company report. A journey's id is its lead id. Nothing here is secret: the report needs the login.
 */
import type { Prefill } from "./types";
import { NETRA_KEYS, isRecord, sessionSlot } from "@netra/lib/storage";

export interface SavedJourney {
  journeyId: string;
  /** The site's company id (quote_details.company_id). */
  companyId: string;
  cin: string;
  /** The Netra product key ("dno"); journeys saved before products existed have none (D&O). */
  product?: string;
  prefill?: Prefill;
}

/** Max journeys kept per tab; the oldest drop off. */
const MAX_JOURNEYS = 10;

const isSavedJourney = (v: unknown): v is SavedJourney =>
  isRecord(v) &&
  typeof v.journeyId === "string" &&
  typeof v.companyId === "string" &&
  typeof v.cin === "string" &&
  (v.product === undefined || typeof v.product === "string");

const journeysSlot = sessionSlot(
  NETRA_KEYS.dnoJourneys,
  2,
  (v: unknown): v is Record<string, SavedJourney> => isRecord(v) && Object.values(v).every(isSavedJourney),
);

const readAll = (): Record<string, SavedJourney> => journeysSlot.read() ?? {};

/** Save (or update) a journey; it becomes the most recent. */
export function saveJourney(next: SavedJourney): void {
  const { [next.journeyId]: earlier, ...rest } = readAll();
  const entries = [...Object.entries(rest), [next.journeyId, { ...earlier, ...next }] as const];
  journeysSlot.write(Object.fromEntries(entries.slice(-MAX_JOURNEYS)));
}

/** The latest journey for a company in this tab. */
/**
 * A company's journey, only when it's for the page's engine product: the same company may have a D&O journey in
 * this tab while it buys Workmen's Compensation. `engineProduct`: the page product's engine key, null when the
 * engine doesn't cover it, undefined while the product isn't known (any journey, as when D&O was the only one).
 * A journey saved before products existed counts as `legacyProduct`.
 */
export function journeyForProduct(journey: SavedJourney | null, engineProduct: string | null | undefined, legacyProduct: string): SavedJourney | null {
  if (!journey) return null;
  if (engineProduct === undefined) return journey;
  return (journey.product ?? legacyProduct) === engineProduct ? journey : null;
}

export function findJourneyByCompany(companyId: string | number | null | undefined): SavedJourney | null {
  if (companyId == null || companyId === "") return null;
  const want = String(companyId);
  const all = Object.values(readAll()).filter((j) => j.companyId === want);
  return all[all.length - 1] ?? null;
}

/** A journey seen in this tab, by its id. */
export function findJourney(journeyId: string | null | undefined): SavedJourney | null {
  if (!journeyId) return null;
  return readAll()[journeyId] ?? null;
}

/**
 * The pre-OTP grant in the company save's `netra` field ({ product, token, expiresAt }) for this
 * product; null when there is none (the gateway couldn't run the prefill, or another product).
 */
export function netraGrantOf(saved: unknown, product: string | undefined): { product: string; token: string } | null {
  const n = isRecord(saved) ? saved.netra : undefined;
  if (!product || !isRecord(n)) return null;
  if (n.product !== product || typeof n.token !== "string" || !n.token) return null;
  return { product, token: n.token };
}

/** The journey id: the lead's id (leadDetails.lead_prospect_id in the company save). */
export function journeyIdOf(saved: unknown): string | null {
  const lead = isRecord(saved) && isRecord(saved.leadDetails) ? saved.leadDetails.lead_prospect_id : undefined;
  if (typeof lead === "number") return String(lead);
  return typeof lead === "string" && lead ? lead : null;
}
