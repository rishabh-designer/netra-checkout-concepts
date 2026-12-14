/** A rating on one risk area. */
export type RiskLevel = "Low" | "Moderate" | "High";

export interface RiskReportContent {
  /** The viewer's file name. `{company}`: the legal name. */
  fileName: string;
  pagesLabel: string;
  /** Above the first page: back to the quote page. */
  backLabel: string;
  /** Running head and foot on every page. */
  brand: string;
  pageOf: string;
  cover: {
    eyebrow: string;
    title: string;
    preparedFor: string;
    reportDate: string;
    reportId: string;
    scoreLabel: string;
    scoreInfo: string;
  };
  summary: { title: string; body: string };
  figures: { value: string; label: string }[];
  areas: {
    title: string;
    intro: string;
    columns: [string, string, string];
    rows: { area: string; finding: string; level: RiskLevel }[];
  };
  coverage: {
    title: string;
    intro: string;
    groups: { label: string; items: { name: string; why: string }[] }[];
    sumInsured: { label: string; value: string; note: string };
  };
  method: { title: string; points: string[] };
  disclaimer: string;
  actions: {
    label: string;
    download: string;
    inbox: string;
    phone: string;
    /** The email check, as Mail Quotes, then "sent". */
    emailBody: string;
    sentEmail: { title: string; body: string };
    sentPhone: { title: string; body: string };
  };
  fallbackCompany: string;
  fallbackName: string;
}
