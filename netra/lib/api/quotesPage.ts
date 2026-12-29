import { mockQuotesPageContent } from "@netra/mocks/quotesPage";
import type { QuotesPageContent } from "@netra/types/quotesPage";

/** Content for the Quotes page. Mock data for now; swap here for a real backend. */
export async function getQuotesPageContent(): Promise<QuotesPageContent> {
  return mockQuotesPageContent;
}
