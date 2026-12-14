import type { RiskReportContent } from "@/types/riskReport";

/** Case A's Customised Risk Report (a mock: what the research found). */
export const mockRiskReportContent: RiskReportContent = {
  fileName: "{company} - Customised Risk Report.pdf",
  pagesLabel: "3 pages",
  backLabel: "Back to Quotes",
  brand: "BimaNetra Customised Risk Report",
  pageOf: "Page {page} of {total}",
  cover: {
    eyebrow: "Directors & Officers Insurance",
    title: "Customised Risk Report",
    preparedFor: "Prepared for {name}",
    reportDate: "Report date: 14 December 2026",
    reportId: "Report ID: BN-DO-2026-04812",
    scoreLabel: "Report Score",
    scoreInfo: "How healthy your business looks to insurers, from what we verified.",
  },
  summary: {
    title: "Executive Summary",
    body: "We checked {company} against public company, court, tax and regulatory records. The business files on time, has a steady financial record and an independent board. Most of its exposure comes from the retail and wholesale trade it works in: disputes with distributors and suppliers, and claims from customers. Two open commercial cases are worth keeping an eye on, but neither names a director.",
  },
  figures: [
    { value: "82.4", label: "Report Score (Excellent)" },
    { value: "46", label: "Checks Run" },
    { value: "312", label: "Public Records Read" },
    { value: "2", label: "Open Flags" },
  ],
  areas: {
    title: "Risk Areas",
    intro: "Six areas insurers look at for a Directors & Officers policy, and what we found in each.",
    columns: ["Area", "What We Found", "Rating"],
    rows: [
      { area: "Governance & Board", finding: "Six directors, two of them independent. Board meetings and filings on time for the last three years.", level: "Low" },
      { area: "Regulatory & Compliance", finding: "Every MCA annual filing on time. One GST notice in 2024, answered and closed.", level: "Low" },
      { area: "Litigation", finding: "Two open civil cases, both commercial disputes with suppliers. No director is named in either.", level: "Moderate" },
      { area: "Financial Health", finding: "Turnover of ₹5 Cr to ₹50 Cr, growing steadily. No loan defaults or charges in default on record.", level: "Low" },
      { area: "Employment Practices", finding: "About 400 people across stores and warehouses. No labour claims or tribunal cases found.", level: "Low" },
      { area: "Distributors & Suppliers", finding: "Common in retail and wholesale. One distributor dispute is in arbitration.", level: "Moderate" },
    ],
  },
  coverage: {
    title: "What Your Cover Should Include",
    intro: "From the risks above, the features a policy for {company} should have. Check each quote's Key Features against this list.",
    groups: [
      {
        label: "Essential",
        items: [
          { name: "Distributor Dispute Defence", why: "One distributor dispute is already in arbitration." },
          { name: "Supplier Contract Claims", why: "Both open cases are with suppliers." },
          { name: "Defence Costs Advance", why: "Legal costs paid as they come, not after a case ends." },
          { name: "Personal Asset Protection", why: "Keeps directors' own savings and property out of reach." },
        ],
      },
      {
        label: "Useful",
        items: [
          { name: "Regulatory Investigations", why: "Cover if the MCA, GST or another regulator opens an inquiry." },
          { name: "Consumer Class Action Defence", why: "Retail brands can face group claims from customers." },
        ],
      },
    ],
    sumInsured: {
      label: "Sum Insured Guide",
      value: "₹5 Cr to ₹10 Cr",
      note: "What businesses of your size and risk usually choose. Your quotes are priced at ₹10 Cr.",
    },
  },
  method: {
    title: "How We Built This Report",
    points: [
      "Company records from the Ministry of Corporate Affairs: directors, filings and charges.",
      "Court and tribunal records across India, searched by company and by director.",
      "GST and tax filings, and notices made public.",
      "News and public statements from the last five years.",
    ],
  },
  disclaimer:
    "This report is based on public records available on the report date and on the details you gave us. It describes risk; it is not advice to buy a particular policy. Final terms and price are set by the insurer.",
  actions: {
    label: "Report actions",
    download: "Download",
    inbox: "Send to Inbox",
    phone: "Send to WhatsApp",
    emailBody: "{name}, verify your email address and we'll send your report to it.",
    sentEmail: { title: "Report sent to your Email", body: "Please check your Inbox for your Risk Report" },
    sentPhone: { title: "Report sent to your WhatsApp", body: "Please check your WhatsApp for your Risk Report" },
  },
  fallbackCompany: "Your Company",
  fallbackName: "you",
};
