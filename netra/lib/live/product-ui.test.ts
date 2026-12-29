import { describe, expect, it } from "vitest";
import { productUi, productUiFor } from "./product-ui";

describe("productUi", () => {
  it("gives D&O all of BimaNetra and the classic L2 popup", () => {
    const ui = productUi("directors-and-officers-insurance");
    expect(ui).toMatchObject({ personalise: true, enginePanel: true, chat: true, intro: true, detailsTabs: true, riskLetter: true });
    expect(ui.buyDrawer).toBe(false);
    expect(ui.companyRow).toBe(false);
    expect(ui.keyFeatures).toBe(true);
  });

  it("gives Workmen's Compensation the no-Netra layout", () => {
    const ui = productUi("workmens-compensation-insurance");
    expect(ui).toMatchObject({ personalise: false, enginePanel: false, chat: false, intro: false, detailsTabs: false, riskLetter: false });
    expect(ui.buyDrawer).toBe(true);
    expect(ui.companyRow).toBe(true);
    expect(ui.keyFeatures).toBe(false);
  });

  it("reads a landing href as its route", () => {
    expect(productUi("/workmens-compensation-insurance/").chat).toBe(false);
    expect(productUi("/directors-and-officers-insurance/").chat).toBe(true);
  });

  it("treats a product not known yet as D&O", () => {
    expect(productUi(undefined).chat).toBe(true);
    expect(productUi("").detailsTabs).toBe(true);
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
