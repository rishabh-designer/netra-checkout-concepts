/**
 * Copy for the D&O prefill and company report. assistedMessage is contract wording:
 * use it unchanged whenever the report is the assisted one.
 */
export const DNO_COPY = {
  assistedMessage: "Your report is ready. Our agents will assist you with your purchase.",
  assistedTitle: "Our Agents Will Assist You",

  business: {
    /** Under a value guessed from the web; values from MCA records show as confirmed. */
    fetched: "Fetched from publicly available sources. BimaNetra can make mistakes.",
    /** Shown in each pick while the company's records load. */
    fetching: "Fetching…",
  },

  quotes: {
    viewReport: "View Risk Report",
    retry: "Try Again",
  },

  chat: {
    limitReached: "You've reached the question limit for these quotes. Our team can help with anything else: request a callback and we'll get in touch.",
    busy: "I'm getting a lot of questions right now. Please ask again in a minute.",
  },

  report: {
    title: "Your Company Report",
    healthLabel: "Report Score",
    incorporated: "Incorporated",
    state: "Registered State",
    companyType: "Company Type",
    business: "Type of Business",
    highlights: "Highlights",
    loading: "Preparing your report…",
    /** The underwriting engine hasn't generated it yet. */
    pending: "Your report is still being prepared. Please check again in a few minutes.",
    error: "We couldn't load the report. Please try again.",
    download: "Download PDF",
    downloading: "Downloading…",
    downloadError: "We couldn't download the PDF. Please try again.",
    close: "Close",
  },
} as const;

/** The company report in its own tab (the document viewer). */
export const RISK_REPORT_COPY = {
  fileName: "{company} - Customised Risk Report.pdf",
  pagesLabel: "{n} pages",
  onePage: "1 page",
  pageOf: "Page {i} of {n}",
  backLabel: "Back to Quotes",
  brand: "BimaNetra Customised Risk Report",
  eyebrow: "Directors & Officers Insurance",
  title: "Customised Risk Report",
  preparedFor: "Prepared for {name}",
  reportDate: "Report date: {date}",
  healthInfo: "How healthy your business looks to insurers, from what we verified.",
  summaryTitle: "Executive Summary",
  summaryHealth: "{company}'s Report Score is {tier}.",
  summaryInsurers: "{count} can cover it for a {limit} limit. The pages that follow show what each one covers, what it leaves out and its deductibles.",
  summaryInsurersNoLimit: "{count} can cover it. The pages that follow show what each one covers, what it leaves out and its deductibles.",
  insurerCount: "{n} insurers",
  oneInsurer: "1 insurer",
  insurersTitle: "Cover by Insurer",
  insurersIntro: "How many of the covers each insurer includes, and the ones it leaves out. Each insurer has its own page after this one.",
  columns: { insurer: "Insurer", covered: "Covered", notCovered: "Not Covered" },
  coveredOf: "{n} of {total}",
  nothingLeftOut: "Nothing left out",
  limitLabel: "Sum Insured",
  limitNote: "Every quote in this report is for a {limit} limit.",
  sourcesTitle: "How We Built This Report",
  sources: [
    "Company records filed with the Ministry of Corporate Affairs: financial figures and the board.",
    "The details you gave us when you asked for quotes.",
    "Each insurer's covers, exclusions and deductibles for Directors & Officers insurance.",
  ],
  insurerIntro: "What {insurer} covers at a {limit} limit.",
  insurerIntroNoLimit: "What {insurer} covers.",
  covered: "Covered",
  notCovered: "Not Covered",
  deductibles: "Deductibles",
  unknownFigure: "-",
  disclaimer:
    "This report is based on public records available on the report date and on the details you gave us. It describes risk; it is not advice to buy a particular policy. Final terms and price are set by the insurer.",
  actionsLabel: "Report actions",
  download: "Download",
  fallbackCompany: "Your Company",
  fallbackName: "you",
} as const;
