/**
 * Session storage used by the BimaNetra UI.
 * - BimaNetra keys ("bimanetra." prefix) go through sessionSlot: versioned and type-checked,
 *   so stale or hand-edited values read as null instead of crashing a page.
 * - Classic site keys are plain JSON owned by StateContext; use readClassic / writeClassic.
 * Every call is safe when storage is unavailable (private mode, server render).
 */

const PREFIX = "bimanetra.";

/** BimaNetra's keys. Add new ones here so clearNetraSession reaches them. */
export const NETRA_KEYS = {
  /** Netra journeys by id (lead id): company, product and prefill (lib/dno/journey.ts). */
  dnoJourneys: `${PREFIX}dno.journeys`,
  /** The signed-in client the keys above belong to (see claimNetraSession). */
  owner: `${PREFIX}owner`,
} as const;

export type NetraKey = (typeof NETRA_KEYS)[keyof typeof NETRA_KEYS];

/** Classic keys BimaNetra reads or writes; their format is the classic code's. */
export const CLASSIC_KEYS = {
  /** StateContext's product (set on every product page). */
  currentProduct: "currentProduct",
  /** StateContext's signed-in client. */
  currentClient: "currentClient",
  /** The quote chosen on the quotes page, read by the purchase flow. */
  selectedQuote: "_selected_quote",
} as const;

export type ClassicKey = (typeof CLASSIC_KEYS)[keyof typeof CLASSIC_KEYS];

export type Check<T> = (value: unknown) => value is T;

function store(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.sessionStorage;
  } catch {
    return null; // access itself can throw (storage disabled)
  }
}

function parse(raw: string | null): unknown {
  if (raw === null) return undefined;
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

function set(key: string, value: unknown): void {
  try {
    store()?.setItem(key, JSON.stringify(value));
  } catch {
    /* full or unavailable: the value just lives in memory */
  }
}

function remove(key: string): void {
  try {
    store()?.removeItem(key);
  } catch {
    /* unavailable: nothing was stored */
  }
}

export interface Slot<T> {
  /** The stored value, or null when there's none (or it fails the check). */
  read(): T | null;
  write(value: T): void;
  clear(): void;
  has(): boolean;
}

/** One BimaNetra key, versioned and type-checked. */
export function sessionSlot<T>(key: NetraKey, version: number, check: Check<T>): Slot<T> {
  const read = (): T | null => {
    const raw = store()?.getItem(key) ?? null;
    if (raw === null) return null;
    const saved = parse(raw) as { v?: unknown; data?: unknown } | undefined;
    if (saved && saved.v === version && check(saved.data)) return saved.data;
    remove(key); // another build's shape, or damaged: drop it
    return null;
  };
  return {
    read,
    write: (value) => set(key, { v: version, data: value }),
    clear: () => remove(key),
    has: () => read() !== null,
  };
}

/** A classic key's value (plain JSON), or null when missing or failing the check. */
export function readClassic<T>(key: ClassicKey, check: Check<T>): T | null {
  const value = parse(store()?.getItem(key) ?? null);
  return check(value) ? value : null;
}

/** Write a classic key in the classic format (plain JSON). */
export function writeClassic(key: ClassicKey, value: unknown): void {
  set(key, value);
}

/** Remove every BimaNetra key (not the classic site's). */
export function clearNetraSession(): void {
  const s = store();
  if (!s) return;
  try {
    const keys: string[] = [];
    for (let i = 0; i < s.length; i++) {
      const k = s.key(i);
      if (k?.startsWith(PREFIX)) keys.push(k);
    }
    keys.forEach((k) => s.removeItem(k));
  } catch {
    /* unavailable */
  }
}

/**
 * Marks `clientId` as the owner of the stored keys. If they belonged to another client
 * (someone else signed in on this tab), clears them first and returns true.
 */
export function claimNetraSession(clientId: string): boolean {
  const owner = ownerSlot.read();
  if (owner === clientId) return false;
  const changed = owner !== null;
  if (changed) clearNetraSession();
  ownerSlot.write(clientId);
  return changed;
}

export const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

export const isStringRecord = (v: unknown): v is Record<string, string> =>
  isRecord(v) && Object.values(v).every((x) => typeof x === "string");

export const isNumber = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

const ownerSlot = sessionSlot(NETRA_KEYS.owner, 1, (v: unknown): v is string => typeof v === "string");
