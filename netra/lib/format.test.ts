import { describe, expect, it } from "vitest";
import { formatInr, premiumOf, productDisplayName, withFirstName } from "./format";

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

describe("productDisplayName", () => {
  it.each([
    // The site's name, the design's.
    ["Directors and Officers Insurance", "Directors & Officers Insurance"],
    ["Contractor's Plant and Machinery Insurance\t", "Contractor's Plant & Machinery Insurance"],
    ["Fire Loss of Profit Insurance Policy", "Fire Loss of Profit Insurance"],
    ["Workmen's Compensation Insurance", "Workmen's Compensation Insurance"],
    ["Commercial General Liability Insurance", "Commercial General Liability Insurance"],
    ["Marine Open Policy", "Marine Open Policy"],
  ])("shows %s as %s", (site, design) => {
    expect(productDisplayName(site)).toBe(design);
  });

  it("is empty for a product not known yet", () => {
    expect(productDisplayName(undefined)).toBe("");
  });
});

describe("withFirstName", () => {
  it("greets by first name, or starts the sentence without one", () => {
    expect(withFirstName("{name}, we're scoring {company}.", "Asha Rao")).toBe("Asha, we're scoring {company}.");
    expect(withFirstName("{name}, we're scoring {company}.", "")).toBe("We're scoring {company}.");
  });
});
