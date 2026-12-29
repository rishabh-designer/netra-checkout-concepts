import { describe, expect, it } from "vitest";
import { formatInr, premiumOf } from "./format";

describe("formatInr", () => {
  it("shows paise only when there are some", () => {
    expect(formatInr(29999)).toBe("₹29,999");
    expect(formatInr(29999.5)).toBe("₹29,999.50");
    expect(formatInr(1_250_000)).toBe("₹12,50,000");
  });
});

describe("premiumOf", () => {
  it("reads the card's own number, never the label", () => {
    expect(premiumOf({ premiumInr: 29999.5 })).toBe(29999.5);
    expect(premiumOf({})).toBeNull();
  });
});

