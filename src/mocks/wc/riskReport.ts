import type { ContentOverlay } from "@/lib/overlay";
import type { RiskReportContent } from "@/types/riskReport";

/**
 * Workmen's Compensation over the D&O Customised Risk Report (src/mocks/riskReport.ts).
 * A DeepPartial: objects merge, arrays are restated whole. Same structure as
 * D&O (six areas, four Essential and two Useful features, four sources), with
 * the findings rewritten for the same Case A company (retail, about 400 staff).
 */
export const wcRiskReportOverlay: ContentOverlay<RiskReportContent> = {
  cover: {
    eyebrow: "Workmen's Compensation Insurance",
    reportId: "Report ID: BN-WC-2026-04812",
  },
  summary: {
    body: "We checked {company} against public company, court, labour and regulatory records. The business pays its ESIC and PF dues on time and has a clean safety record. Most of its exposure comes from its warehouses, where staff lift, load and drive forklifts. One open compensation claim and the forklift work are worth keeping an eye on.",
  },
  areas: {
    intro: "Six areas insurers look at for a Workmen's Compensation policy, and what we found in each.",
    rows: [
      { area: "Workplace Safety Record", finding: "No serious injuries or deaths reported in the last three years. Warehouse safety checks done every year.", level: "Low" },
      { area: "Workforce Size & Wages", finding: "About 400 people across stores and warehouses, with a yearly wage bill of around ₹14 Cr.", level: "Low" },
      { area: "Nature of Work", finding: "Mostly store and office work. Warehouse staff handle loading and forklifts, which falls in a higher hazard class.", level: "Moderate" },
      { area: "Past Claims", finding: "One open compensation claim, for a back injury in a warehouse in 2025. No other claims in five years.", level: "Moderate" },
      { area: "Statutory Compliance", finding: "ESIC and PF paid on time every month for the last three years. Shop and warehouse licences are current.", level: "Low" },
      { area: "Contractor Use", finding: "Loading and housekeeping go through two labour contractors. Both are registered and share their workers' ESIC records.", level: "Low" },
    ],
  },
  coverage: {
    groups: [
      {
        label: "Essential",
        items: [
          { name: "Statutory Compensation", why: "Pays what the Employees' Compensation Act requires for injury or death at work." },
          { name: "Medical Expenses", why: "Treatment costs for injured staff, like the open warehouse claim." },
          { name: "Occupational Disease", why: "Illness caused by the work itself, such as strain from regular lifting." },
          { name: "Contract Workers Cover", why: "Loading and housekeeping staff come through labour contractors." },
        ],
      },
      {
        label: "Useful",
        items: [
          { name: "Legal Costs", why: "Cover to defend a claim before the Employees' Compensation Commissioner." },
          { name: "Commuting Cover", why: "Staff injured on the way to or from a store or warehouse." },
        ],
      },
    ],
    sumInsured: {
      note: "What businesses with your team size and wage bill usually choose. Your quotes are priced at ₹10 Cr.",
    },
  },
  method: {
    points: [
      "Company records from the Ministry of Corporate Affairs: filings and charges.",
      "ESIC and EPFO records, searched by company.",
      "Labour court and Employees' Compensation Commissioner records across India.",
      "News and public statements from the last five years.",
    ],
  },
};
