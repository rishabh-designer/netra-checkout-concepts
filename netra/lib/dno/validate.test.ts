import { describe, expect, it } from "vitest";
import { BadResponse, parseClientReport, parsePrefillResponse } from "./validate";

describe("parsePrefillResponse", () => {
  it("reads unknown enum values as not known", () => {
    const r = parsePrefillResponse({
      status: "report_ready",
      prefill: { companyName: "Infosys", companyType: "public_limited", typeOfBusiness: "space_tech", turnoverBand: "700cr_plus", suggestedSumInsuredInr: 50_000_000, sources: { companyType: "probe" } },
    });
    expect(r).toMatchObject({
      status: "report_ready",
      prefill: { companyType: "public_limited", typeOfBusiness: null, turnoverBand: "700cr_plus", suggestedSumInsuredInr: 50_000_000, subsidiaries: null },
    });
  });

  it("knows only the contract's statuses", () => {
    expect(parsePrefillResponse({ status: "pending_report" })).toEqual({ status: "pending_report" });
    expect(() => parsePrefillResponse({ status: "queued" })).toThrow(BadResponse);
  });
});

describe("parseClientReport", () => {
  it("falls back to the assisted report without a known tier", () => {
    expect(parseClientReport({ status: "ready", healthTier: "Great", company: { name: "X" } })).toEqual({ status: "ready", message: "assisted" });
  });

  it("reads the engine's reportStatus", () => {
    const good = parseClientReport({ status: "ready", reportStatus: "Good", company: { name: "Acme" }, figures: [], limit: "₹5 Cr", insurers: [], pdfPath: "/x.pdf" });
    expect(good).toMatchObject({ status: "ready", healthTier: "Good", company: { name: "Acme" }, highlights: [], hasPdf: true });
    expect(parseClientReport({ status: "ready", reportStatus: "Need more data for review", company: { name: "Acme" }, message: "team note" })).toEqual({ status: "ready", message: "assisted" });
  });

  it("reads the figures, limit and each insurer's covers, dropping malformed entries", () => {
    const report = parseClientReport({
      status: "ready",
      reportStatus: "Good",
      company: { name: "Acme" },
      figures: [{ key: "turnover", label: "Turnover", value: "₹49.27 Cr", amount: 492685000 }, { key: "boardSize", label: "Board size", value: null }, { value: "x" }],
      limit: "₹2 Cr",
      insurers: [
        {
          insurer: "HDFC ERGO",
          covered: [{ label: "Civil fines and penalties", details: "Full Limits" }, { details: "no label" }],
          notCovered: [{ label: "Wallersteiner clause", details: "Not Covered" }],
          deductibles: "Side A: Nil",
        },
        { covered: [] },
      ],
    });
    expect(report).toMatchObject({
      figures: [{ label: "Turnover", value: "₹49.27 Cr" }, { label: "Board size", value: null }],
      limit: "₹2 Cr",
      insurers: [
        {
          insurer: "HDFC ERGO",
          covered: [{ label: "Civil fines and penalties", details: "Full Limits" }],
          notCovered: [{ label: "Wallersteiner clause", details: "Not Covered" }],
          deductibles: "Side A: Nil",
        },
      ],
    });
  });
});
