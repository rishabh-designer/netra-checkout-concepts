import { beforeEach, describe, expect, it } from "vitest";
import { NETRA_KEYS, claimNetraSession, clearNetraSession, isNumber, isRecord, sessionSlot } from "./storage";

/** A minimal sessionStorage for the node test environment. */
class MemoryStorage implements Storage {
  private map = new Map<string, string>();
  get length() {
    return this.map.size;
  }
  clear() {
    this.map.clear();
  }
  getItem(k: string) {
    return this.map.get(k) ?? null;
  }
  key(i: number) {
    return [...this.map.keys()][i] ?? null;
  }
  removeItem(k: string) {
    this.map.delete(k);
  }
  setItem(k: string, v: string) {
    this.map.set(k, String(v));
  }
}

const storage = new MemoryStorage();
(globalThis as unknown as { window: { sessionStorage: Storage } }).window = { sessionStorage: storage };

interface Order {
  id: string;
  paidAt: number;
}
const isOrder = (v: unknown): v is Order => isRecord(v) && typeof v.id === "string" && isNumber(v.paidAt);

describe("sessionSlot", () => {
  beforeEach(() => storage.clear());

  it("round-trips a value in a versioned envelope", () => {
    const slot = sessionSlot(NETRA_KEYS.dnoJourneys, 1, isOrder);
    slot.write({ id: "AB12CD", paidAt: 1 });
    expect(JSON.parse(storage.getItem(NETRA_KEYS.dnoJourneys)!)).toEqual({ v: 1, data: { id: "AB12CD", paidAt: 1 } });
    expect(slot.read()).toEqual({ id: "AB12CD", paidAt: 1 });
    expect(slot.has()).toBe(true);
  });

  it("drops another version's value, a bad shape and broken JSON", () => {
    const slot = sessionSlot(NETRA_KEYS.dnoJourneys, 2, isOrder);
    storage.setItem(NETRA_KEYS.dnoJourneys, JSON.stringify({ v: 1, data: { id: "X", paidAt: 1 } }));
    expect(slot.read()).toBeNull();
    expect(storage.getItem(NETRA_KEYS.dnoJourneys)).toBeNull();

    storage.setItem(NETRA_KEYS.dnoJourneys, JSON.stringify({ v: 2, data: { id: 7 } }));
    expect(slot.read()).toBeNull();

    storage.setItem(NETRA_KEYS.dnoJourneys, "{not json");
    expect(slot.read()).toBeNull();
  });
});

describe("clearNetraSession / claimNetraSession", () => {
  beforeEach(() => storage.clear());

  it("clears only BimaNetra's keys", () => {
    storage.setItem(NETRA_KEYS.dnoJourneys, "x");
    storage.setItem("currentClient", "{}");
    clearNetraSession();
    expect(storage.getItem(NETRA_KEYS.dnoJourneys)).toBeNull();
    expect(storage.getItem("currentClient")).toBe("{}");
  });

  it("keeps the first client's data, clears it for the next one", () => {
    storage.setItem(NETRA_KEYS.dnoJourneys, "anonymous lead");
    expect(claimNetraSession("1984")).toBe(false);
    expect(storage.getItem(NETRA_KEYS.dnoJourneys)).toBe("anonymous lead");
    expect(claimNetraSession("1984")).toBe(false);
    expect(claimNetraSession("2001")).toBe(true);
    expect(storage.getItem(NETRA_KEYS.dnoJourneys)).toBeNull();
  });
});
