import { describe, expect, it } from "vitest";
import { insurerIdOf, toQuoteCards, type ApiQuote, detailRows } from "./quote-cards";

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
