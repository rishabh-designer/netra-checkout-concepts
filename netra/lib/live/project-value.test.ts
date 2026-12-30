import { describe, expect, it } from "vitest";
import { coverOn, isIncomplete, projectTotal, withCover, withTerrorism, withValue, type ProjectValues } from "./project-value";

const typed = (values: ProjectValues, key: string, amount: string) =>
  // As typing does: digit by digit.
  [...amount].reduce((v, _, i) => withValue(v, key, amount.slice(0, i + 1)), values);

describe("Terrorism's amount (CAR, EAR and CPM)", () => {
  it("is on from the start, and fills in as the project value is typed", () => {
    expect(coverOn({}, "terrorismValue")).toBe(true);
    const values = typed({}, "constructionProjectValue", "5000000");
    expect(values).toEqual({ constructionProjectValue: "5000000", terrorismValue: 5000000 });
  });

  it("follows the project value and the plant value, as the classic figure", () => {
    let values = typed({}, "constructionProjectValue", "5000000");
    values = typed(values, "plantAndMachineryValue", "1000000");
    expect(values.terrorismValue).toBe(6000000);
    values = withValue(values, "constructionProjectValue", "7000000");
    expect(values.terrorismValue).toBe(8000000);
    expect(withCover(values, "plantAndMachineryValue", false).terrorismValue).toBe(7000000);
  });

  it("stays as typed once the customer changes it", () => {
    let values = typed({}, "constructionProjectValue", "5000000");
    values = withValue(values, "terrorismValue", "3000000");
    expect(withValue(values, "constructionProjectValue", "9000000").terrorismValue).toBe("3000000");
    expect(withValue(withValue(values, "terrorismValue", ""), "constructionProjectValue", "9000000").terrorismValue).toBe("");
  });

  it("is emptied when switched off, and stays off when the value changes", () => {
    const values = typed({}, "constructionProjectValue", "5000000");
    const off = withCover(values, "terrorismValue", false);
    expect(off.terrorismValue).toBe("");
    expect(coverOn(off, "terrorismValue")).toBe(false);
    expect(withValue(off, "constructionProjectValue", "9000000").terrorismValue).toBe("");
    expect(withCover(off, "terrorismValue", true).terrorismValue).toBe(5000000);
  });

  it("is a returning customer's own amount when they gave one, and filled in when they never did", () => {
    const saved = { constructionProjectValue: "5000000", terrorismValue: "2000000" };
    expect(withValue(saved, "constructionProjectValue", "6000000").terrorismValue).toBe("2000000");
    expect(withTerrorism({ constructionProjectValue: "5000000" }).terrorismValue).toBe(5000000);
  });

  it("isn't saved without a figure", () => {
    expect(withValue({ constructionProjectValue: "5", terrorismValue: 5 }, "constructionProjectValue", "")).toEqual({ constructionProjectValue: "" });
    expect(projectTotal({})).toBe(0);
  });
});

describe("the other covers", () => {
  const saved: ProjectValues = {
    constructionProjectValue: "5000000",
    terrorismValue: 6000000,
    thirdPartyLimitLiability: 52,
    surroundingPropertyValue: "300000",
    plantAndMachineryValue: "1000000",
  };

  it("start off for a new customer and on for a saved amount", () => {
    for (const cover of ["thirdPartyLimitLiability", "surroundingPropertyValue", "plantAndMachineryValue"] as const) {
      expect(coverOn({}, cover)).toBe(false);
      expect(coverOn(saved, cover)).toBe(true);
    }
  });

  it("empty what a returning customer saved when switched off", () => {
    expect(withCover(saved, "plantAndMachineryValue", false)).toMatchObject({ plantAndMachineryValue: "", terrorismValue: 5000000 });
    expect(withCover(saved, "surroundingPropertyValue", false).surroundingPropertyValue).toBe("");
    // The surrounding property goes with third party liability.
    expect(withCover(saved, "thirdPartyLimitLiability", false)).toMatchObject({ thirdPartyLimitLiability: "", surroundingPropertyValue: "" });
  });

  it("need their amount once on", () => {
    const value = { constructionProjectValue: "5000000", terrorismValue: 5000000 };
    expect(isIncomplete({}, { terrorismValue: true })).toBe(true);
    expect(isIncomplete(value, { terrorismValue: true })).toBe(false);
    expect(isIncomplete(value, { terrorismValue: true, plantAndMachineryValue: true })).toBe(true);
    expect(isIncomplete(value, { thirdPartyLimitLiability: true })).toBe(true);
    expect(isIncomplete({ ...value, thirdPartyLimitLiability: 52 }, { thirdPartyLimitLiability: true })).toBe(false);
    expect(isIncomplete({ constructionProjectValue: "5000000", terrorismValue: "" }, { terrorismValue: false })).toBe(false);
  });
});
