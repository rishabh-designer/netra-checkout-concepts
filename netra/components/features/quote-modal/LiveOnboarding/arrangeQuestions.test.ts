import { describe, expect, it } from "vitest";
import { productSteps } from "@netra/lib/live/product-steps";
import { planQuestions, sameSections } from "@netra/lib/live/question-plan";

// D&O's arrangement (its two steps are its two sections); the other products' are in lib/live/question-plan.test.ts.
const steps = productSteps("directors-and-officers-insurance");
const q = (id: number, section: number, sequence: number, extra = {}) => ({ id, section, sequence, ...extra });

describe("arranging D&O's questions", () => {
  it("moves the coverage question from Business to the end of Risk", () => {
    const business = [q(1, 1, 1), q(2, 1, 2, { optionType: "limitOfLiability" })];
    const risk = [q(3, 2, 1), q(4, 2, 5)];
    const { sections } = planQuestions([business, risk], steps);
    expect(sections[0].map((x) => x.id)).toEqual([1]);
    expect(sections[1].map((x) => x.id)).toEqual([3, 4, 2]);
    expect(sections[1][2]).toMatchObject({ section: 2, sequence: 6 });
  });

  it("applies custom wording by schema name", () => {
    const loaded = [[q(1, 1, 1, { leadSchemaName: "mx_Company_Type", questionLabel: "Type", toolTip: "API tip" })]];
    const { sections } = planQuestions(loaded, steps, { mx_Company_Type: { label: "Company Type", tooltip: "" } });
    expect(sections[0][0]).toMatchObject({ questionLabel: "Company Type", toolTip: "" });
  });

  it("puts design questions in the design's order and leaves the others in place", () => {
    const s = (schema: string) => ({ leadSchemaName: schema });
    const business = [q(3, 1, 1, s("mx_Industry")), q(9, 1, 2), q(4, 1, 3, s("mx_Annual_Turnover")), q(5, 1, 4, s("mx_Company_Type"))];
    const copy = { mx_Company_Type: { order: 0 }, mx_Industry: { order: 1 }, mx_Annual_Turnover: { order: 2 } };
    const { sections } = planQuestions([business], steps, copy);
    // The form sorts a section by sequence.
    const shown = [...sections[0]].sort((a, b) => a.sequence - b.sequence);
    expect(shown.map((x) => x.id)).toEqual([5, 9, 3, 4]);
    expect(sameSections(planQuestions(sections, steps, copy).sections, sections)).toBe(true);
  });

  it("changes nothing when there is nothing to change, so it doesn't loop", () => {
    const sections = [[q(1, 1, 1)], [q(2, 2, 1), q(3, 2, 2, { optionType: "limitOfLiability" })]];
    expect(sameSections(planQuestions(sections, steps).sections, sections)).toBe(true);
  });
});
