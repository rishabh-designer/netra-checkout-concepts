import type { ContentOverlay } from "@/lib/overlay";
import type { RiskReportContent } from "@/types/riskReport";

/** General Liability over the D&O Customised Risk Report: the same Case A company,
 *  with illustrative findings. */
export const cglRiskReportOverlay: ContentOverlay<RiskReportContent> = {
  cover: { eyebrow: "Commercial General Liability Insurance", reportId: "Report ID: BN-CGL-2026-04812" },
  summary: { body: "We checked {company} against public company, court, labour and regulatory records. The business files on time and has a steady safety record. Most of its exposure comes from shoppers in its stores and contractors in its warehouses. The number of locations is worth keeping an eye on." },
  areas: {
    intro: "Six areas insurers look at for a General Liability policy, and what we found in each.",
    rows: [
      { area: "Premises & Footfall", finding: "Stores open to the public, plus warehouses.", level: "Moderate" },
      { area: "Number of Locations", finding: "About 12 locations, each with its own risk.", level: "Moderate" },
      { area: "Safety Compliance", finding: "Licences are current and no serious incident is on record.", level: "Low" },
      { area: "Contractors", finding: "Outside contractors work in the warehouses.", level: "Moderate" },
      { area: "Injury Claims", finding: "No bodily injury claims found in public records.", level: "Low" },
      { area: "Regulatory & Compliance", finding: "Every MCA annual filing on time.", level: "Low" },
    ],
  },
  coverage: {
    groups: [
      {
        label: "Essential",
        items: [
          { name: "Customer Injury in Stores", why: "Shoppers visit the stores every day." },
          { name: "Warehouse Visitor Injury", why: "Drivers and visitors move around loading areas." },
          { name: "Contractor Liability", why: "Contractors work on your premises." },
          { name: "Defence Costs Advance", why: "Legal costs paid as they come, not after a case ends." },
        ],
      },
      {
        label: "Useful",
        items: [
          { name: "Fire Damage to Neighbours", why: "Stores share walls with other businesses." },
          { name: "Advertising Injury", why: "The business runs its own brand campaigns." },
        ],
      },
    ],
    sumInsured: { value: "₹1 Cr to ₹2 Cr", note: "What businesses of your size and risk usually choose. Your quotes are priced at ₹1 Cr." },
  },
  method: {
    points: [
      "Company records from the Ministry of Corporate Affairs: filings and charges.",
      "Court and tribunal records across India, searched by company.",
      "GST and tax filings, and notices made public.",
      "News and public statements from the last five years.",
    ],
  },
};
