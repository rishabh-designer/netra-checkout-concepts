import { describe, expect, it } from "vitest";
import { cleanAmount, limitLine } from "./limit";

describe("cleanAmount", () => {
  it("keeps a real amount", () => {
    expect(cleanAmount("₹5 Cr")).toBe("₹5 Cr");
    expect(cleanAmount(" ₹50 Lakh ")).toBe("₹50 Lakh");
  });

  it("drops empty, zero and placeholder values", () => {
    for (const v of [undefined, null, "", "  ", "₹0", "₹ 0", "0", "null", "undefined", "NaN", "-", "—", "Select", 0, {}]) {
      expect(cleanAmount(v)).toBeNull();
    }
  });
});

describe("limitLine", () => {
  it("takes the first usable source with its own label", () => {
    expect(limitLine([{ value: "" }, { value: "₹2 Cr", label: "Sum Insured" }, { value: "₹9 Cr" }], "Limit of Liability")).toEqual({ label: "Sum Insured", value: "₹2 Cr" });
  });

  it("uses the fallback label when the source has none", () => {
    expect(limitLine([{ value: "₹5 Cr" }], "Limit of Liability")).toEqual({ label: "Limit of Liability", value: "₹5 Cr" });
  });

  it("prefers the backend's amount after payment", () => {
    expect(limitLine([{ value: "₹5 Cr" }, { value: "₹1 Cr", label: "Sum Insured" }], "Limit of Liability")?.value).toBe("₹5 Cr");
  });

  it("adds the rupee sign to a bare backend amount", () => {
    expect(limitLine([{ value: "5 Cr" }], "Limit of Liability")?.value).toBe("₹5 Cr");
    expect(limitLine([{ value: "₹5 Cr" }], "Limit of Liability")?.value).toBe("₹5 Cr");
  });

  it("no usable amount: no line", () => {
    expect(limitLine([{ value: null }, { value: "₹0" }], "Limit of Liability")).toBeUndefined();
  });
});
