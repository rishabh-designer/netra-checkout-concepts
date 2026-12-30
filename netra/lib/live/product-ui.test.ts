import { afterEach, describe, expect, it, vi } from "vitest";
import { productUi, productUiFor, showsLimitOfLiability, showsLimitOfLiabilityFor } from "./product-ui";

afterEach(() => vi.unstubAllEnvs());

describe("productUi", () => {
  it("gives D&O all of BimaNetra", () => {
    const ui = productUi("directors-and-officers-insurance");
    expect(ui).toMatchObject({ personalise: true, enginePanel: true, chat: true, intro: true, detailsTabs: true, riskLetter: true });
    expect(ui.companyRow).toBe(false);
    expect(ui.keyFeatures).toBe(true);
  });

  it("gives Workmen's Compensation the no-Netra layout", () => {
    const ui = productUi("workmens-compensation-insurance");
    expect(ui).toMatchObject({ personalise: false, enginePanel: false, chat: false, intro: false, detailsTabs: false, riskLetter: false });
    expect(ui.companyRow).toBe(true);
    expect(ui.keyFeatures).toBe(false);
  });

  it("reads a landing href as its route", () => {
    expect(productUi("/workmens-compensation-insurance/").chat).toBe(false);
    expect(productUi("/directors-and-officers-insurance/").chat).toBe(true);
  });

  it("keeps BimaNetra off for Professional Indemnity and CGL until their switch is on", () => {
    vi.stubEnv("NEXT_PUBLIC_NETRA_UI_PRODUCTS", "");
    for (const route of ["professional-indemnity-insurance", "errors-and-omissions-insurance", "general-liability-insurance"]) {
      expect(productUi(route)).toEqual(productUi("workmens-compensation-insurance"));
    }
    vi.stubEnv("NEXT_PUBLIC_NETRA_UI_PRODUCTS", " EO ");
    expect(productUi("professional-indemnity-insurance").chat).toBe(true);
    expect(productUi("general-liability-insurance").chat).toBe(false);
  });

  it("has no BimaNetra switch for Cyber", () => {
    vi.stubEnv("NEXT_PUBLIC_NETRA_UI_PRODUCTS", "eo,cgl,cyber");
    expect(productUi("cyber-insurance").chat).toBe(false);
  });

  it("treats a product not known yet as D&O", () => {
    expect(productUi(undefined).chat).toBe(true);
    expect(productUi("").detailsTabs).toBe(true);
  });
});

describe("showsLimitOfLiability", () => {
  it("is on for D&O, E&O and CGL, and off for the other products", () => {
    vi.stubEnv("NEXT_PUBLIC_NETRA_UI_PRODUCTS", "");
    for (const route of ["directors-and-officers-insurance", "professional-indemnity-insurance", "errors-and-omissions-insurance", "general-liability-insurance"]) {
      expect(showsLimitOfLiability(route)).toBe(true);
    }
    for (const route of ["workmens-compensation-insurance", "fire-insurance", "cyber-insurance"]) expect(showsLimitOfLiability(route)).toBe(false);
  });

  it("by short name: D&O yes, WC no, not known yet as D&O", () => {
    expect(showsLimitOfLiabilityFor({ shortName: "D&O" })).toBe(true);
    expect(showsLimitOfLiabilityFor({ shortName: "WC" })).toBe(false);
    expect(showsLimitOfLiabilityFor(null)).toBe(true);
  });
});

describe("productUiFor", () => {
  it("finds the product by its short name", () => {
    expect(productUiFor({ shortName: "D&O" }).chat).toBe(true);
    expect(productUiFor({ shortName: "WC" }).chat).toBe(false);
  });

  it("treats a product with no short name yet as D&O", () => {
    expect(productUiFor(null).riskLetter).toBe(true);
    expect(productUiFor({}).riskLetter).toBe(true);
  });

  it("gives a product without a route the no-Netra layout", () => {
    expect(productUiFor({ shortName: "NOT-A-PRODUCT" }).chat).toBe(false);
  });
});
