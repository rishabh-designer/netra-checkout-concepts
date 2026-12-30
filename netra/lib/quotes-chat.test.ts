import { describe, expect, it } from "vitest";
import { mockQuotesPageContent } from "@netra/mocks/quotesPage";
import { quotesContentFor } from "@netra/mocks/quotesProducts";
import type { QuoteCardData } from "@netra/types/quotesPage";
import { coverageMatch } from "./risk-fit";
import { answerQuotesQuestion, starterQuestions, type QuotesChatContext } from "./quotes-chat";

const chat = mockQuotesPageContent.chat;
const replies = chat.replies;

/** An assisted journey: the business's details, and no quotes at all. */
const noQuotes: QuotesChatContext = {
  quotes: [],
  company: "Reliance Industries Limited",
  sumInsured: "₹25 Cr",
  details: [
    { key: "type", label: "Company Type", value: "Public Limited Company" },
    { key: "turnover", label: "Annual Turnover", value: "₹700 Cr and Above" },
  ],
  phone: "+91-90365-54785",
};

describe("Ask NetraBot with no quotes", () => {
  it("has its own starter chips", () => {
    expect(chat.askSuggestionsNoQuotes?.length).toBeGreaterThan(0);
  });

  // The chips shown when there's nothing to price or compare must each get a
  // real answer from the business's details, never the "not sure" fallback.
  it.each(chat.askSuggestionsNoQuotes ?? [])("answers %s", (chip) => {
    const answer = answerQuotesQuestion(chip, noQuotes, replies);
    expect(answer).not.toBe(replies.fallback);
    expect(answer).not.toMatch(/\{\w+\}/); // every placeholder filled
  });

  it("answers what D&O is, the details shared, and how to reach an expert", () => {
    const [whatIs, details, expert] = chat.askSuggestionsNoQuotes ?? [];
    expect(answerQuotesQuestion(whatIs, noQuotes, replies)).toBe(replies.whatIsDo);
    const shared = answerQuotesQuestion(details, noQuotes, replies);
    expect(shared).toContain("Reliance Industries Limited");
    expect(shared).not.toMatch(/these quotes/i); // there are none
    expect(shared).toContain("\n• Company Type: Public Limited Company");
    expect(answerQuotesQuestion(expert, noQuotes, replies)).toContain("+91-90365-54785");
  });
});

const quote = (insurer: string, extra: Partial<QuoteCardData> = {}): QuoteCardData => ({ id: insurer, insurer, logoSrc: "", sumInsured: "₹5 Cr", ...extra });

describe("product words", () => {
  it.each(["/professional-indemnity-insurance/", "/general-liability-insurance/"])("%s never talks about D&O", (href) => {
    const { content } = quotesContentFor(mockQuotesPageContent, href);
    const [whatIs] = content.chat.askSuggestionsNoQuotes ?? [];
    expect(answerQuotesQuestion(whatIs, noQuotes, content.chat.replies)).toBe(content.chat.replies.whatIsDo);
    const { greetingNoQuotes, askSuggestionsNoQuotes, replies: r } = content.chat;
    const { exchanges } = content.detailsPanel.botIntro;
    expect(JSON.stringify([greetingNoQuotes, askSuggestionsNoQuotes, r.needs, r.whatIsDo, exchanges])).not.toMatch(/D&O|Directors|directors/);
  });

  it("leaves D&O's as they are", () => {
    expect(quotesContentFor(mockQuotesPageContent, "/directors-and-officers-insurance/").content).toBe(mockQuotesPageContent);
  });
});

describe("starter questions", () => {
  const base: QuotesChatContext = { ...noQuotes, quotes: [quote("Future Generali"), quote("HDFC ERGO")] };

  it("names insurers that are on the page, never the copy's examples", () => {
    const chips = starterQuestions(chat, base, 10);
    expect(chips).toContain("Compare Future Generali and HDFC ERGO");
    expect(chips.join(" ")).not.toMatch(/\{\w+\}|Royal Sundaram/);
  });

  it("drops exclusion and key-line questions when there are none (D&O)", () => {
    const dno = { ...base, keyLines: { coverages: ["Defence costs"], exclusions: [] } };
    const chips = starterQuestions(chat, dno, 10);
    expect(chips).toContain("What are my key coverages?");
    expect(chips.some((c) => /exclu|not cover/i.test(c))).toBe(false);
    expect(starterQuestions(chat, base, 10).some((c) => /\bkey\b/i.test(c))).toBe(false);
  });

  it("drops a two-insurer question when there is one quote", () => {
    expect(starterQuestions(chat, { ...base, quotes: [quote("HDFC ERGO")] }, 10).some((c) => c.startsWith("Compare"))).toBe(false);
  });

  // Every chip shown must get a real answer.
  it("answers every chip it offers", () => {
    const scored: QuotesChatContext = {
      ...base,
      keyLines: { coverages: ["Defence costs"], exclusions: [] },
      quotes: base.quotes.map((q) => ({ ...q, price: "₹10,000", premiumInr: 10000, riskFit: { met: 1, total: 1, lines: [{ title: "Defence costs", kind: "coverage", met: true }] } })),
    };
    for (const chip of starterQuestions(chat, scored, 10)) expect(answerQuotesQuestion(chip, scored, replies), chip).not.toBe(replies.fallback);
  });
});

describe("coverageMatch", () => {
  it("counts a key exclusion against a policy that lists it", () => {
    const lines = [
      { title: "Defence costs", kind: "coverage" as const, met: true },
      { title: "Fraud", kind: "exclusion" as const, met: true },
      { title: "War", kind: "exclusion" as const, met: false },
      { title: "Fines", kind: "coverage" as const, met: false },
    ];
    expect(coverageMatch({ met: 2, total: 4, lines })).toBe(50);
    const excludesAll = lines.map((l) => (l.kind === "exclusion" ? { ...l, met: true } : l));
    expect(coverageMatch({ met: 3, total: 4, lines: excludesAll })).toBe(25);
  });
});
