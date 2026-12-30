import type { QuoteCardData, QuotesChatContent } from "@netra/types/quotesPage";
import { exclusionsOf, linesInFavour, quoteMatch } from "@netra/lib/risk-fit";
import { premiumOf } from "@netra/lib/format";

export interface QuotesChatContext {
  quotes: QuoteCardData[];
  company: string;
  sumInsured: string;
  /** `key` is the onboarding field name. */
  details: { key?: string; label: string; value: string }[];
  phone: string;
  /** The key lines every quote's match is measured against; none when the business isn't scored. */
  keyLines?: { coverages: string[]; exclusions: string[] };
  /** Policy tabs that list exclusions. */
  exclusionTabs?: string[];
}

type Replies = QuotesChatContent["replies"];

const fill = (t: string, v: Record<string, string>) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");

/** "a, b and c" */
const list = (items: string[], and: string) =>
  items.length < 2 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")}${and}${items[items.length - 1]}`;

/** A bulleted list, one "• " line per item: the chat shows it as bullets. */
const bullets = (items: string[]) => items.map((item) => `\n• ${item}`).join("");

/* Words that don't identify an insurer on their own. */
const STOP = new Set(["general", "insurance", "company", "your", "personalised", "quote"]);

/* Ways a user might refer to an insurer: full name, first word, or second word. */
const aliasesOf = (insurer: string) => {
  const words = insurer.toLowerCase().split(/\s+/);
  return [insurer.toLowerCase(), words[0], words[1]].filter((w) => w && w.length > 2 && !STOP.has(w));
};

const has = (q: string, re: RegExp) => re.test(q);

/**
 * Answers a question using only what's on the page, matching keywords from most
 * specific to least. Never recommends an insurer (IRDAI rules).
 */
export function answerQuotesQuestion(question: string, ctx: QuotesChatContext, r: Replies): string {
  const q = question.toLowerCase().replace(/[’']/g, "'").trim();
  const all = ctx.quotes;
  const priced = all.filter((x) => x.price && premiumOf(x) !== null);
  const names = (qs: QuoteCardData[]) => list(qs.map((x) => x.insurer), r.and);
  const mentioned = all.filter((x) => aliasesOf(x.insurer).some((a) => q.includes(a)));
  // Dedupe by insurer (one insurer can have two plans).
  const insurers = mentioned.filter((x, i) => mentioned.findIndex((y) => y.insurer === x.insurer) === i);
  const priceOf = (x: QuoteCardData) => x.price ?? "unpriced";
  const topOf = (x: QuoteCardData) => list((x.policy?.top ?? x.coverages ?? []).slice(0, 2), r.and) || "its standard cover";

  // Must run before the no-recommend check, since it can contain "should I".
  if (has(q, /attention|focus|look at|watch out/)) {
    const key = ctx.keyLines;
    if (!key) return r.keyNone;
    return fill(key.exclusions.length ? r.attention : r.attentionCoverages, { total: String(key.coverages.length + key.exclusions.length) });
  }

  if (has(q, /\b(best|recommend|should i|suggest|better|which one|pick)\b/) && insurers.length < 2) return r.noRecommend;

  // "What coverage do I need?": answered from the onboarding details.
  if (has(q, /(what|which) (kind|type|sort)s? of cover|cover(age)?s? (do )?i need|do i need|need (any )?cover/)) {
    const detail = (key: string) => ctx.details.find((d) => d.key === key)?.value?.trim() ?? "";
    const about = [detail("type"), detail("business"), detail("turnover") && fill(r.needsTurnover, { turnover: detail("turnover") })].filter(Boolean).join(", ");
    return fill(r.needs, { company: ctx.company, about: about ? ` (${about})` : "", count: String(all.length), sum: ctx.sumInsured });
  }

  const exclAsked = has(q, /exclu/);
  if (has(q, /\bkey\b/) && (exclAsked || has(q, /cover/))) {
    const key = ctx.keyLines;
    if (!key) return r.keyNone;
    const kind = exclAsked ? "exclusion" : "coverage";
    const lines = exclAsked ? key.exclusions : key.coverages;
    if (insurers.length === 1) {
      const x = insurers[0];
      const fit = (x.riskFit?.lines ?? []).filter((l) => l.kind === kind);
      const met = fit.filter((l) => l.met).map((l) => l.title);
      const missing = fit.filter((l) => !l.met).map((l) => l.title);
      const v = { insurer: x.insurer, count: String(lines.length), met: String(met.length), matched: bullets(met), missing: bullets(missing) };
      if (!missing.length) return fill(exclAsked ? r.keyExclusionsAll : r.keyCoveragesAll, v);
      if (!met.length) return fill(exclAsked ? r.keyExclusionsNone : r.keyCoveragesNone, v);
      return fill(exclAsked ? r.keyExclusionsSome : r.keyCoveragesSome, v);
    }
    return fill(exclAsked ? r.keyExclusions : r.keyCoverages, { count: String(lines.length), list: bullets(lines) });
  }

  // Coverage match for one quote, or all quotes ranked.
  if (has(q, /\bmatch/)) {
    const scored = all.filter((x) => quoteMatch(x) !== undefined);
    if (!scored.length) return r.matchNone;
    const pct = (x: QuoteCardData) => quoteMatch(x) ?? 0;
    if (insurers.length === 1 && insurers[0].riskFit) {
      const x = insurers[0];
      return fill(r.matchOne, { insurer: x.insurer, pct: String(pct(x)), met: String(linesInFavour(x.riskFit!)), total: String(x.riskFit!.total) });
    }
    const ranked = [...scored].sort((a, b) => pct(b) - pct(a)).map((x) => `${x.insurer} ${pct(x)}%`);
    const total = scored.find((x) => x.riskFit)?.riskFit?.total ?? (ctx.keyLines ? ctx.keyLines.coverages.length + ctx.keyLines.exclusions.length : 0);
    return fill(r.match, { total: String(total), list: bullets(ranked) });
  }

  if (insurers.length >= 2 || (has(q, /compare|differ|\bvs\b|versus/) && priced.length >= 2)) {
    const [a, b] = insurers.length >= 2 ? insurers : priced;
    return fill(r.compare, { a: a.insurer, b: b.insurer, priceA: priceOf(a), priceB: priceOf(b), topA: topOf(a), topB: topOf(b) });
  }

  if (insurers.length === 1) {
    const x = insurers[0];
    if (has(q, /not cover|exclu|doesn't|does not|won't|isn't covered/)) {
      const ex = exclusionsOf(x, ctx.exclusionTabs).slice(0, 3);
      return ex.length ? fill(r.exclusions, { insurer: x.insurer, list: bullets(ex) }) : r.fallback;
    }
    if (has(q, /price|premium|cost|how much|₹|rate/))
      return fill(x.price ? r.price : r.priceOffline, { insurer: x.insurer, price: x.price ?? "", sum: ctx.sumInsured });
    const top = x.policy?.top ?? x.coverages ?? [];
    return top.length
      ? fill(r.coverages, { insurer: x.insurer, list: bullets(top) })
      : fill(r.priceOffline, { insurer: x.insurer });
  }

  if (has(q, /cheap|lowest|least|minimum|afford|low price|budget/) && priced.length) {
    const low = Math.min(...priced.map((y) => premiumOf(y)!));
    const tied = priced.filter((y) => premiumOf(y) === low);
    return fill(tied.length > 1 ? r.cheapestTied : r.cheapest, { insurer: names(tied), price: tied[0].price!, sum: ctx.sumInsured });
  }
  if (has(q, /expensive|highest|costliest|most/) && priced.length) {
    const high = Math.max(...priced.map((y) => premiumOf(y)!));
    const tied = priced.filter((y) => premiumOf(y) === high);
    return fill(r.priciest, { insurer: names(tied), price: tied[0].price! });
  }
  if (has(q, /immediate|buy (it )?now|right now|instant|online|today/)) {
    const now = all.filter((x) => x.immediate);
    return now.length ? fill(r.immediate, { list: names(now) }) : r.immediateNone;
  }
  if (has(q, /offline|get quote|no price|unpriced|without (a )?price/)) {
    const off = ctx.quotes.filter((x) => !x.price);
    return off.length ? fill(r.offline, { list: names(off) }) : r.fallback;
  }
  if (has(q, /india only|only india|within india/)) {
    const ind = all.filter((x) => x.territory === "india");
    return ind.length ? fill(r.india, { list: names(ind) }) : r.fallback;
  }
  if (has(q, /worldwide|abroad|international|global|outside india|overseas|countr/)) {
    const ww = all.filter((x) => x.territory === "worldwide");
    return ww.length ? fill(r.worldwide, { list: names(ww) }) : r.fallback;
  }
  if (has(q, /sum insured|how much cover|cover amount|limit|coverage amount/)) return fill(r.sumInsured, { sum: ctx.sumInsured });
  if (has(q, /claims made|claims basis|claims-made/)) return r.claimsBasis;
  if (has(q, /my details|my company|\bpan\b|turnover|business type|about me|details/))
    return fill(all.length ? r.details : r.detailsNoQuotes, { company: ctx.company, list: bullets(ctx.details.map((d) => `${d.label}: ${d.value}`)) });
  if (r.whatIsTerms.some((t) => q.includes(t)) || has(q, /what does this insurance/)) return r.whatIsDo;
  if (has(q, /how many|number of quotes|count|all (the )?quotes|list/))
    return fill(r.count, { count: String(all.length), list: bullets(all.map((x) => x.insurer)) });
  if (has(q, /help|call|expert|phone|human|agent|talk to|contact/)) return fill(r.help, { phone: ctx.phone });
  if (has(q, /thank|thanks|great|cool|ok\b|okay/)) return r.thanks;
  if (has(q, /^(hi|hello|hey|namaste)\b/)) return r.greet;
  return r.fallback;
}

/**
 * Starter questions for the Ask box and the chat drawer: `{a}` and `{b}` take
 * the first two insurers on the page. Drops any that would only get the
 * fallback: a missing insurer, or exclusions when there are none.
 */
export function starterQuestions(content: QuotesChatContent, ctx: QuotesChatContext, max: number): string[] {
  if (!ctx.quotes.length) return (content.askSuggestionsNoQuotes ?? []).slice(0, max);
  const [a, b] = [...new Set(ctx.quotes.map((q) => q.insurer))];
  const hasExclusions = !!ctx.keyLines?.exclusions.length || ctx.quotes.some((q) => exclusionsOf(q, ctx.exclusionTabs).length);
  const chips = [...(ctx.keyLines ? (content.suggestionsScored ?? []) : []), ...content.suggestions]
    .filter((chip) => (!chip.includes("{a}") || a) && (!chip.includes("{b}") || b))
    .filter((chip) => hasExclusions || !/exclu|not cover/i.test(chip))
    .filter((chip) => ctx.keyLines?.coverages.length || !/\bkey\b/i.test(chip))
    .filter((chip) => ctx.quotes.some((q) => q.price) || !/price/i.test(chip))
    .map((chip) => fill(chip, { a: a ?? "", b: b ?? "" }));
  return [...new Set(chips)].slice(0, max);
}
