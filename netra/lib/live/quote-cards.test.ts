import { describe, expect, it } from "vitest";
import { insurerIdOf, toQuoteCards, type ApiQuote, detailRows } from "./quote-cards";
import { NO_COVERS, type InsurerCovers } from "./insurer-covers";

const quote = (id: number, premium: number, immediate: boolean, netra?: ApiQuote["netra"]): ApiQuote => ({
  quote_item_uuid: `qi-${id}`,
  premium,
  isImmediatePurchaseAvailable: immediate,
  insurer: { id, fullName: `Insurer ${id}` },
  netra,
});

describe("toQuoteCards", () => {
  it("classic quotes: Immediate Purchase first", () => {
    const { cards } = toQuoteCards([quote(1, 9000, false), quote(2, 12000, true)], [], { comparable: true });
    expect(cards.map((c) => c.id)).toEqual(["qi-2", "qi-1"]);
  });

  it("Netra quotes keep the engine's rank order and its coverage match", () => {
    const { cards, raw } = toQuoteCards(
      [quote(1, 9000, false, { insurerKey: "tata_aig", rank: 1, coverageMatchPercent: 92.4 }), quote(2, 12000, true, { insurerKey: "hdfc_ergo", rank: 2, coverageMatchPercent: 70 })],
      [{ id: 9, fullName: "ICICI Lombard" }],
      { comparable: true, netra: true },
    );
    expect(cards.map((c) => c.id)).toEqual(["qi-1", "qi-2", "request-9"]);
    expect(cards.map((c) => c.matchPercent)).toEqual([92, 70, undefined]);
    const first = raw.get("qi-1");
    expect(first?.kind === "priced" && first.quote.netra?.insurerKey).toBe("tata_aig");
  });
});

describe("an unpriced quote's features", () => {
  const covers = (byId: Record<string, Record<string, { title: string; body: string }[]>>): InsurerCovers => ({ tabs: [], byInsurer: new Map(Object.entries(byId)) });
  const unpriced = [{ id: 9, fullName: "ICICI Lombard" }, { id: 8, fullName: "Generali Central" }];
  const loaded = covers({ "8": { "cover-1": [{ title: "Court fees", body: "Covered" }] } });

  it("has none once the details loaded and none came back", () => {
    const { cards } = toQuoteCards([], unpriced, { comparable: false, covers: loaded, coversStatus: "ready" });
    expect(cards.map((c) => c.noFeatures)).toEqual([true, undefined]);
  });

  it("keeps today's look, with its details, when they came back", () => {
    const { cards } = toQuoteCards([], unpriced, { comparable: false, covers: loaded, coversStatus: "ready" });
    expect(cards[1].detailsUnavailable).toBe(false);
    expect(cards[1].policy?.tabs).toEqual(loaded.byInsurer.get("8"));
  });

  it("counts an insurer with only Not Covered rows as empty", () => {
    const onlyNo = covers({ "9": { "cover-1": [{ title: "Court fees", body: "Not Covered" }, { title: "Fines", body: "not covered." }] } });
    const { cards } = toQuoteCards([], unpriced, { comparable: false, covers: onlyNo, coversStatus: "ready" });
    expect(cards[0].noFeatures).toBe(true);
    expect(cards[0].detailsUnavailable).toBe(true);
  });

  it("one real row among Not Covered rows is enough", () => {
    const some = covers({ "9": { "cover-1": [{ title: "Court fees", body: "Not Covered" }, { title: "Defence", body: "Up to the limit" }] } });
    const { cards } = toQuoteCards([], unpriced, { comparable: false, covers: some, coversStatus: "ready" });
    expect(cards[0].noFeatures).toBeUndefined();
    expect(cards[0].detailsUnavailable).toBe(false);
  });

  it("waits for the details, so the label doesn't flicker", () => {
    const { cards } = toQuoteCards([], unpriced, { comparable: false, covers: null, coversStatus: "pending" });
    expect(cards.map((c) => c.noFeatures)).toEqual([undefined, undefined]);
  });

  it("a failed request says nothing about features", () => {
    const { cards } = toQuoteCards([], unpriced, { comparable: false, covers: NO_COVERS, coversStatus: "failed" });
    expect(cards.map((c) => c.noFeatures)).toEqual([undefined, undefined]);
    expect(NO_COVERS.failed).toBe(true);
  });

  it("a product with no cover groups has no features", () => {
    const { cards } = toQuoteCards([], unpriced, { comparable: false, covers: null, coversStatus: "ready" });
    expect(cards.map((c) => c.noFeatures)).toEqual([true, true]);
  });

  it("never marks a quote with a price, whatever came back", () => {
    const { cards } = toQuoteCards([quote(1, 9000, false)], [], { comparable: false, covers: NO_COVERS, coversStatus: "failed" });
    expect(cards[0].noFeatures).toBeUndefined();
    expect(cards[0].detailsUnavailable).toBe(true);
  });

  it("finds an unpriced quote item's covers by its insurer", () => {
    const { cards } = toQuoteCards([], [{ id: 103, fullName: "Generali Central", insurer: { id: 8 } }], { comparable: false, covers: loaded, coversStatus: "ready" });
    expect(cards[0].noFeatures).toBeUndefined();
    expect(cards[0].detailsUnavailable).toBe(false);
  });
});

describe("insurerIdOf", () => {
  it("a priced quote: its insurer", () => {
    expect(insurerIdOf({ kind: "priced", quote: { premium: 100, insurer: { id: 14 } } })).toBe(14);
  });

  it("an unpriced insurer from get-quotes: its own id", () => {
    expect(insurerIdOf({ kind: "unpriced", insurer: { id: 8, fullName: "Generali Central" } })).toBe(8);
  });

  it("an unpriced quote item from quotes by uuid: the item's insurer, not the item", () => {
    expect(insurerIdOf({ kind: "unpriced", insurer: { id: 103, fullName: "Generali Central", insurer: { id: 8 } } })).toBe(8);
  });
});

describe("detailRows", () => {
  const answer = (label: string, answerText: string, prefix?: string, sequence = 1) =>
    ({ answerText, question: { questionLabel: label, enabled: true, prefix, section: 1, sequence } }) as never;

  it("shows a rupee amount in Indian grouping, other answers as given", () => {
    expect(detailRows([answer("Building", '"2000000"', "₹"), answer("Pincode", "560019", undefined, 2)])).toEqual([
      { label: "Building", value: "₹ 20,00,000" },
      { label: "Pincode", value: "560019" },
    ]);
  });
});
