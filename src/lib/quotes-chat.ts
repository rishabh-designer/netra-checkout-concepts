import type { QuoteCardData, QuotesChatContent } from "@/types/quotesPage";
import { coverageMatch } from "@/lib/risk-fit";

/** What Ask BimaNetra can see on the Quotes page. */
export interface QuotesChatContext {
  quotes: QuoteCardData[];
  /** The Gold Quote, and whether the customer has revealed it yet. */
  gold?: { quote: QuoteCardData; revealed: boolean };
  company: string;
  sumInsured: string;
  /** Your Details, as shown in the sidebar (`key` names the onboarding field). */
  details: { key?: string; label: string; value: string }[];
  phone: string;
  /** A scored business's key lines (the Gold Quote's): what every quote's
   *  match is measured against. None for Case C. */
  keyLines?: { coverages: string[]; exclusions: string[] };
}

type Replies = QuotesChatContent["replies"];

/** A button under a reply: "showGold" opens the Personalised Quote's details. */
export type ChatAction = "showGold";
/** A reply that carries a button. */
export interface ChatReply {
  text: string;
  action?: ChatAction;
}

const fill = (t: string, v: Record<string, string>) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");

/** "a, b and c" */
const list = (items: string[], and: string) =>
  items.length < 2 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")}${and}${items[items.length - 1]}`;

/** A bulleted list, one "• " line per item: the chat shows it as bullets. */
const bullets = (items: string[]) => items.map((item) => `\n• ${item}`).join("");

const amount = (price?: string) => Number((price ?? "").replace(/[^\d]/g, "")) || 0;

/* Words that name no insurer on their own ("Your Personalised Quote"). */
const STOP = new Set(["general", "insurance", "company", "your", "personalised", "quote", "gold"]);

/* The words someone might use for an insurer: its first word ("hdfc",
   "generali"), plus any "ergo" / "lombard"-style second word. */
const aliasesOf = (insurer: string) => {
  const words = insurer.toLowerCase().split(/\s+/);
  return [insurer.toLowerCase(), words[0], words[1]].filter((w) => w && w.length > 2 && !STOP.has(w));
};

const has = (q: string, re: RegExp) => re.test(q);

/**
 * answerQuotesQuestion — Ask BimaNetra's reply to a typed question, built only
 * from what's on the page (the quotes, the revealed Gold Quote, Your Details).
 * Keyword intents, checked most specific first. It never picks an insurer
 * (IRDAI): "which is best" gets the differences instead.
 */
export function answerQuotesQuestion(question: string, ctx: QuotesChatContext, r: Replies): string | ChatReply {
  const q = question.toLowerCase().replace(/[’']/g, "'").trim();
  const goldShown = ctx.gold?.revealed ? [ctx.gold.quote] : [];
  const all = [...goldShown, ...ctx.quotes];
  const priced = all.filter((x) => x.price);
  const names = (qs: QuoteCardData[]) => list(qs.map((x) => x.insurer), r.and);
  const mentioned = all.filter((x) => aliasesOf(x.insurer).some((a) => q.includes(a)));
  // Dedupe by insurer (the Gold card can share one with a feed card).
  const insurers = mentioned.filter((x, i) => mentioned.findIndex((y) => y.insurer === x.insurer) === i);
  const priceOf = (x: QuoteCardData) => x.price ?? "unpriced";
  const topOf = (x: QuoteCardData) => list((x.policy?.top ?? x.coverages ?? []).slice(0, 2), r.and) || "its standard cover";

  // "Where should I give my attention?": what differs most, never a pick. (Before
  // the no-recommend check: its "should I" asks where to look, not which to buy.)
  if (has(q, /attention|focus|look at|watch out/)) {
    const key = ctx.keyLines;
    if (!key) return r.keyNone;
    return fill(r.attention, { total: String(key.coverages.length + key.exclusions.length) });
  }

  if (has(q, /\b(best|recommend|should i|suggest|better|which one|pick)\b/) && insurers.length < 2) return r.noRecommend;

  // "What kind of coverages do I need?": what D&O protects, set against the
  // business's own details (whatever was entered at onboarding).
  if (has(q, /(what|which) (kind|type|sort)s? of cover|cover(age)?s? (do )?i need|do i need|need (any )?cover/)) {
    const detail = (key: string) => ctx.details.find((d) => d.key === key)?.value?.trim() ?? "";
    const about = [detail("type"), detail("business"), detail("turnover") && fill(r.needsTurnover, { turnover: detail("turnover") })].filter(Boolean).join(", ");
    return fill(r.needs, { company: ctx.company, about: about ? ` (${about})` : "", count: String(all.length), sum: ctx.sumInsured });
  }

  // The business's key lines: what they are, and how one quote meets them.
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

  // Coverage Match: one quote's, or every quote's, highest first. (A "best
  // match" question never gets here: it's turned down above.)
  if (has(q, /\bmatch/)) {
    const scored = all.filter((x) => coverageMatch(x.riskFit) !== undefined);
    if (!scored.length) return r.matchNone;
    const pct = (x: QuoteCardData) => coverageMatch(x.riskFit) ?? 0;
    if (insurers.length === 1 && insurers[0].riskFit) {
      const x = insurers[0];
      return fill(r.matchOne, { insurer: x.insurer, pct: String(pct(x)), met: String(x.riskFit!.met), total: String(x.riskFit!.total) });
    }
    const ranked = [...scored].sort((a, b) => pct(b) - pct(a)).map((x) => `${x.insurer} ${pct(x)}%`);
    return fill(r.match, { total: String(scored[0].riskFit!.total), list: bullets(ranked) });
  }

  // "What is the Gold Quote?": what it is, then where this one stands.
  if (has(q, /gold|personali[sz]ed quote/) && has(q, /what is|what's|whats|explain|mean|about/) && ctx.gold) {
    const g = ctx.gold.quote;
    const total = (ctx.keyLines?.coverages.length ?? 0) + (ctx.keyLines?.exclusions.length ?? 0);
    const status = g.price && g.logoSrc ? fill(r.goldWhatPriced, { insurer: g.insurer, price: g.price }) : r.goldWhatPending;
    return fill(r.goldWhat, { total: String(total), status });
  }

  if (insurers.length >= 2 || (has(q, /compare|differ|\bvs\b|versus/) && priced.length >= 2)) {
    const [a, b] = insurers.length >= 2 ? insurers : priced;
    return fill(r.compare, { a: a.insurer, b: b.insurer, priceA: priceOf(a), priceB: priceOf(b), topA: topOf(a), topB: topOf(b) });
  }

  if (has(q, /gold|personali[sz]ed quote/)) {
    if (!ctx.gold) return r.fallback;
    // Not priced yet (Case B): say it's ready, and offer to open it.
    if (!ctx.gold.revealed || !ctx.gold.quote.price) return { text: r.goldLocked, action: "showGold" };
    return fill(r.goldRevealed, { insurer: ctx.gold.quote.insurer, price: ctx.gold.quote.price, list: topOf(ctx.gold.quote) });
  }

  if (insurers.length === 1) {
    const x = insurers[0];
    if (has(q, /not cover|exclu|doesn't|does not|won't|isn't covered/)) {
      const ex = x.policy?.exclusions.slice(0, 3).map((e) => e.title) ?? [];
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
    const low = Math.min(...priced.map((y) => amount(y.price)));
    const tied = priced.filter((y) => amount(y.price) === low);
    return fill(tied.length > 1 ? r.cheapestTied : r.cheapest, { insurer: names(tied), price: tied[0].price!, sum: ctx.sumInsured });
  }
  if (has(q, /expensive|highest|costliest|most/) && priced.length) {
    const high = Math.max(...priced.map((y) => amount(y.price)));
    const tied = priced.filter((y) => amount(y.price) === high);
    return fill(r.priciest, { insurer: names(tied), price: tied[0].price! });
  }
  if (has(q, /immediate|buy (it )?now|right now|instant|online|today/)) {
    const now = all.filter((x) => x.immediate);
    return now.length ? fill(r.immediate, { list: names(now) }) : r.fallback;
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
    return fill(r.details, { company: ctx.company, list: bullets(ctx.details.map((d) => `${d.label}: ${d.value}`)) });
  if (has(q, /what is d|what's d|d&o|d and o|directors and officers|directors & officers|what does this insurance/)) return r.whatIsDo;
  if (has(q, /how many|number of quotes|count|all (the )?quotes|list/))
    return fill(r.count, { count: String(all.length), list: bullets(all.map((x) => x.insurer)) });
  if (has(q, /help|call|expert|phone|human|agent|talk to|contact/)) return fill(r.help, { phone: ctx.phone });
  if (has(q, /thank|thanks|great|cool|ok\b|okay/)) return r.thanks;
  if (has(q, /^(hi|hello|hey|namaste)\b/)) return r.greet;
  return r.fallback;
}
