import type { QuotesPageContent } from "@netra/types/quotesPage";

/** Words that belong to one product; the rest of the page is the same for all. */
interface ProductWords {
  /** The name in the page's title and the features popup, where it's shorter than the product's own. */
  feedName?: string;
  /** The product in a sentence: "Ask me what {inShort} insurance is". */
  inShort: string;
  needs: string;
  whatIsDo: string;
  whatIsTerms: string[];
  claimsBasis?: string;
  /** NetraBot's introduction: its first question, and the answers to that and "Who does it protect?". */
  intro: { question: string; does: string; protects: string };
}

const PROFESSIONAL_INDEMNITY: ProductWords = {
  inShort: "Professional Indemnity",
  needs:
    "For {company}{about}, Professional Indemnity pays when a client says your work or advice caused them a loss. At its core: defence costs, compensation, and claims over data, documents or confidentiality. All {count} quotes are for {sum} of cover.",
  whatIsDo: "Professional Indemnity insurance pays legal costs and compensation when a client says your work or advice caused them a loss.",
  whatIsTerms: ["what is professional", "what's professional", "professional indemnity", "e&o", "errors and omissions", "errors & omissions", "what is pi"],
  intro: {
    question: "What does Professional Indemnity do?",
    does: "It pays when a client says your work caused them a loss.",
    protects: "{company}, its partners and its staff.",
  },
};

/** By product route. D&O's words are the page's own; a product without NetraBot needs none. */
const PRODUCT_WORDS: Readonly<Record<string, ProductWords>> = {
  "professional-indemnity-insurance": PROFESSIONAL_INDEMNITY,
  "errors-and-omissions-insurance": PROFESSIONAL_INDEMNITY,
  "general-liability-insurance": {
    feedName: "General Liability Insurance",
    inShort: "General Liability",
    needs:
      "For {company}{about}, General Liability pays when your premises or operations injure someone or damage their property. At its core: defence costs, compensation and medical costs. All {count} quotes are for {sum} of cover.",
    whatIsDo: "Commercial General Liability insurance pays legal costs and compensation when your business injures someone or damages their property.",
    whatIsTerms: ["what is general", "what's general", "general liability", "cgl", "what is commercial"],
    claimsBasis: "Your quote's wording says whether it pays by when the incident happened or when the claim is made.",
    intro: {
      question: "What does General Liability do?",
      does: "It pays when your business injures someone or damages their property.",
      protects: "{company}, its partners and its staff.",
    },
  },
};

/** The Quotes page's content for a product (its route or href), and its shorter name for the title, if it has one. */
export function quotesContentFor(base: QuotesPageContent, href: string): { content: QuotesPageContent; feedName?: string } {
  const words = PRODUCT_WORDS[href.replace(/^\/+|\/+$/g, "")];
  if (!words) return { content: base };
  const { chat, detailsPanel } = base;
  const [, , ...others] = detailsPanel.botIntro.exchanges;
  return {
    feedName: words.feedName,
    content: {
      ...base,
      chat: {
        ...chat,
        askSuggestionsNoQuotes: chat.askSuggestionsNoQuotes?.map((s, i) => (i ? s : `What is ${words.inShort} insurance?`)),
        greetingNoQuotes: chat.greetingNoQuotes?.replace("D&O", words.inShort),
        replies: {
          ...chat.replies,
          needs: words.needs,
          whatIsDo: words.whatIsDo,
          whatIsTerms: words.whatIsTerms,
          ...(words.claimsBasis && { claimsBasis: words.claimsBasis }),
        },
      },
      detailsPanel: {
        ...detailsPanel,
        botIntro: {
          ...detailsPanel.botIntro,
          exchanges: [
            { q: words.intro.question, a: words.intro.does },
            { q: "Who does it protect?", a: words.intro.protects },
            ...others,
          ],
        },
      },
    },
  };
}
