import { RISK_REPORT_COPY as C } from "@netra/lib/dno/copy";
import type { ClientReport } from "@netra/lib/dno/types";

type FullReport = Exclude<ClientReport, { message: "assisted" }>;

/** The report's summary, from what the engine sent: the health tier, and how many insurers can cover the limit. */
export function reportSummary(report: FullReport, company: string): string {
  const health = C.summaryHealth.replace("{company}", company).replace("{tier}", report.healthTier);
  const n = report.insurers.length;
  if (!n) return health;
  const count = n === 1 ? C.oneInsurer : C.insurerCount.replace("{n}", String(n));
  const insurers = (report.limit ? C.summaryInsurers.replace("{limit}", report.limit) : C.summaryInsurersNoLimit).replace("{count}", count);
  return `${health} ${insurers}`;
}
