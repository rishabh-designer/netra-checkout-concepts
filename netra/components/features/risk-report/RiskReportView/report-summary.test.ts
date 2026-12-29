import { describe, expect, it } from "vitest";
import { reportSummary } from "./report-summary";

const base = { status: "ready" as const, healthTier: "Good" as const, company: { name: "Acme", incorporationYear: null, registeredState: null, companyType: null, typeOfBusiness: null }, highlights: [], figures: [], hasPdf: false };
const insurer = (name: string) => ({ insurer: name, covered: [], notCovered: [], deductibles: null });

describe("reportSummary", () => {
  it("names the tier, the insurers and the limit", () => {
    expect(reportSummary({ ...base, limit: "₹2 Cr", insurers: [insurer("A"), insurer("B")] }, "Acme")).toBe(
      "Acme's business health is Good. 2 insurers can cover it for a ₹2 Cr limit. The pages that follow show what each one covers, what it leaves out and its deductibles.",
    );
  });

  it("leaves out what the engine didn't send", () => {
    expect(reportSummary({ ...base, limit: null, insurers: [insurer("A")] }, "Acme")).toBe(
      "Acme's business health is Good. 1 insurer can cover it. The pages that follow show what each one covers, what it leaves out and its deductibles.",
    );
    expect(reportSummary({ ...base, limit: "₹2 Cr", insurers: [] }, "Acme")).toBe("Acme's business health is Good.");
  });
});
