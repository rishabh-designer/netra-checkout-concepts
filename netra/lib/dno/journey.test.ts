import { describe, expect, it } from "vitest";
import { journeyForProduct, type SavedJourney } from "./journey";

const dno: SavedJourney = { journeyId: "j1", companyId: "42", cin: "U1", product: "dno" };
const legacy: SavedJourney = { journeyId: "j0", companyId: "42", cin: "U1" };

describe("journeyForProduct", () => {
  it("keeps a journey for the page's own engine product", () => {
    expect(journeyForProduct(dno, "dno", "dno")).toBe(dno);
  });

  it("drops a D&O journey on a page for a product the engine doesn't cover (Workmen's Compensation)", () => {
    expect(journeyForProduct(dno, null, "dno")).toBeNull();
  });

  it("drops a journey for another engine product", () => {
    expect(journeyForProduct(dno, "cyber", "dno")).toBeNull();
  });

  it("keeps any journey while the page's product isn't known", () => {
    expect(journeyForProduct(dno, undefined, "dno")).toBe(dno);
  });

  it("counts a journey saved before products existed as the legacy product", () => {
    expect(journeyForProduct(legacy, "dno", "dno")).toBe(legacy);
    expect(journeyForProduct(legacy, null, "dno")).toBeNull();
  });

  it("has nothing without a journey", () => {
    expect(journeyForProduct(null, "dno", "dno")).toBeNull();
  });
});
