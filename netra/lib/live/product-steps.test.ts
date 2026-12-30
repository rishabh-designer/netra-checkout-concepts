import { describe, expect, it } from "vitest";
import { DEFAULT_STEPS, PRODUCT_STEPS, productSteps, stepOfQuestion, stepOfSection } from "./product-steps";

describe("product steps", () => {
  it("names D&O's steps as the design does", () => {
    expect(productSteps("/directors-and-officers-insurance/").map((s) => s.label)).toEqual(["Business", "Risk"]);
  });

  it("names the other products' steps as the 30 Dec design does", () => {
    const labels = (route: string) => productSteps(route).map((s) => s.label);
    expect(labels("fire-and-burglary-insurance")).toEqual(["Business", "Cover", "Location", "Claims"]);
    expect(labels("contractor-all-risk-policy")).toEqual(["Project", "Cover"]);
    expect(labels("erection-all-risk-insurance")).toEqual(["Project", "Cover"]);
    expect(labels("contractor-plant-and-machinery-insurance")).toEqual(["Location", "Machinery", "Cover"]);
    expect(labels("fire-loss-of-profit-insurance-policy")).toEqual(["Policy", "Cover", "Claims"]);
    expect(labels("machinery-loss-of-profit-insurance")).toEqual(["Policy", "Cover", "Claims"]);
    expect(labels("machinery-breakdown-insurance")).toEqual(["Machinery", "Claims"]);
    expect(labels("workmens-compensation-insurance")).toEqual(["Business", "Cover"]);
    expect(labels("product-liability-insurance")).toEqual(["Business", "Policy"]);
    expect(labels("commercial-crime-insurance")).toEqual(["Business", "Policy", "Claims"]);
    expect(labels("professional-indemnity-insurance")).toEqual(["Business", "Cover"]);
    expect(labels("general-liability-insurance")).toEqual(["Business", "Cover"]);
    expect(labels("cyber-insurance")).toEqual(["Business", "Cover"]);
  });

  it("maps sections by their number, gaps included, and unlisted ones to the last step", () => {
    const cgl = productSteps("general-liability-insurance");
    expect(stepOfSection(cgl, 1)).toBe(0);
    expect(stepOfSection(cgl, 4)).toBe(1);
    expect(stepOfSection(cgl, 6)).toBe(1);
    expect(stepOfSection(cgl, 9)).toBe(1);
    expect(stepOfSection(cgl, undefined)).toBe(1);
  });

  it("asks a question where its words say, before its section", () => {
    const pi = productSteps("professional-indemnity-insurance");
    expect(stepOfQuestion(pi, { section: 2, questionLabel: "Does Your Business Have Subsidiaries?" })).toBe(0);
    expect(stepOfQuestion(pi, { section: 2, questionLabel: "Any Claims?" })).toBe(1);
  });

  it("falls back to two steps for a product not listed", () => {
    expect(productSteps("event-insurance")).toBe(DEFAULT_STEPS);
    expect(stepOfSection(DEFAULT_STEPS, 3)).toBe(1);
  });

  it("gives every product at least one named step, each section in one step only", () => {
    for (const steps of Object.values(PRODUCT_STEPS)) {
      expect(steps.length).toBeGreaterThan(0);
      const sections = steps.flatMap((s) => s.sections);
      expect(new Set(sections).size).toBe(sections.length);
      for (const s of steps) expect(s.label.trim()).not.toBe("");
    }
  });
});
