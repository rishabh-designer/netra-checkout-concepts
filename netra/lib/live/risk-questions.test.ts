import { describe, expect, it } from "vitest";
import { riskComplete, riskError, riskFormFor, type RiskAnswers } from "./risk-questions";

const EO: RiskAnswers = { natureOfServices: "medium", topClientRevenue: "25", contractualLiability: "all_capped", priorClaims: "no_claims" };
const CGL: RiskAnswers = {
  premisesType: "office_no_public", locations: "1", safetyCompliance: "fully_compliant", noFactoryLicence: "no", priorClaims: "no_claims", injuryClaims: "no",
};

describe("riskFormFor", () => {
  it("gives Professional Indemnity and CGL their engine questions, and other products none", () => {
    expect(riskFormFor({ shortName: "PII" })?.questions.map((q) => q.key)).toEqual(Object.keys(EO));
    expect(riskFormFor({ shortName: "CGL" })?.questions.map((q) => q.key)).toEqual(Object.keys(CGL));
    expect(riskFormFor({ shortName: "D&O" })).toBeUndefined();
    expect(riskFormFor(undefined)).toBeUndefined();
  });
});

describe("riskComplete", () => {
  const eo = riskFormFor({ shortName: "PII" })!.questions;
  const cgl = riskFormFor({ shortName: "CGL" })!.questions;
  it("needs every answer", () => {
    expect(riskComplete(eo, EO)).toBe(true);
    expect(riskComplete(cgl, CGL)).toBe(true);
    expect(riskComplete(eo, { ...EO, priorClaims: "" })).toBe(false);
    expect(riskComplete(cgl, {})).toBe(false);
  });
  it("keeps numbers in range", () => {
    const [, share] = eo;
    const [, locations] = cgl;
    expect(riskError(share, "0")).toBeUndefined();
    expect(riskError(share, "100")).toBeUndefined();
    expect(riskError(share, "101")).toBe("Enter a number from 0 to 100");
    expect(riskError(share, "")).toBe("");
    expect(riskError(locations, "0")).toBe("Enter 1 or more");
  });
});
