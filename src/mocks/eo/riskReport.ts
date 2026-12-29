import type { ContentOverlay } from "@/lib/overlay";
import type { RiskReportContent } from "@/types/riskReport";

/** Professional Indemnity (E&O) over the D&O Customised Risk Report: the same Case A company,
 *  with illustrative findings. */
export const eoRiskReportOverlay: ContentOverlay<RiskReportContent> = {
  cover: { eyebrow: "Professional Indemnity Insurance", reportId: "Report ID: BN-EO-2026-04812" },
  summary: { body: "We checked {company} against public company, court, tax and regulatory records. The business files on time and has a steady financial record. Most of its exposure comes from the design, marketing and service work it does for partners and clients. One distributor dispute is worth keeping an eye on." },
  areas: {
    intro: "Six areas insurers look at for a Professional Indemnity policy, and what we found in each.",
    rows: [
      { area: "Nature of Services", finding: "Marketing, design and HR work for franchisees and distributors.", level: "Moderate" },
      { area: "Client Concentration", finding: "The largest client brings about 25% of revenue.", level: "Low" },
      { area: "Contracts", finding: "Most client contracts cap liability. A few older ones don't.", level: "Moderate" },
      { area: "Claims History", finding: "No professional claims found in public records.", level: "Low" },
      { area: "Data Handling", finding: "Customer data is collected through stores and online orders.", level: "Moderate" },
      { area: "Regulatory & Compliance", finding: "Every MCA annual filing on time.", level: "Low" },
    ],
  },
  coverage: {
    groups: [
      {
        label: "Essential",
        items: [
          { name: "Client Contract Claims", why: "One distributor dispute is already in arbitration." },
          { name: "Campaign IP Infringement", why: "The business runs its own brand campaigns." },
          { name: "Data Breach Defence", why: "Customer data is held across stores and online." },
          { name: "Defence Costs Advance", why: "Legal costs paid as they come, not after a case ends." },
        ],
      },
      {
        label: "Useful",
        items: [
          { name: "Lost Documents", why: "Client and partner paperwork is handled daily." },
          { name: "Sub-Contractor Errors", why: "Outside agencies do part of the work." },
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
