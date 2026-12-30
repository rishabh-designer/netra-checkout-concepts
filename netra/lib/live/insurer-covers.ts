/** Builds the quote popup's tabs from the insurer covers API (same source as the classic "View All Features" and compare pages). */
import type { CompareViewContent, FeatureItem, FeatureTab } from "@netra/types/quotesPage";

/* API shapes as the classic pages read them (there's no schema). */
interface ApiInsurerCover {
  text?: string;
  insurer?: { id?: number | string };
}
interface ApiCoverItem {
  id?: number | string;
  text?: string;
  sequence?: number;
  insurerCovers?: ApiInsurerCover[];
}
export interface ApiCoverGroup {
  id?: number | string;
  text?: string;
  sequence?: number;
  insurerCoverItems?: ApiCoverItem[];
}

export interface InsurerCovers {
  /** Tabs in the design's order. Items list every row any insurer has; per-insurer text is in byInsurer. */
  tabs: FeatureTab[];
  /** Per insurer id: each tab's items, by tab key. */
  byInsurer: Map<string, Record<string, FeatureItem[]>>;
  /** The request failed (or answered with something else than cover groups): nothing is known, not "no covers". */
  failed?: boolean;
}

export const NO_COVERS: InsurerCovers = { tabs: [], byInsurer: new Map(), failed: true };

const bySequence = <T extends { sequence?: number }>(list: T[]) =>
  [...list].sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0));

/** The covers' text is HTML: convert to plain text (never render it as HTML). */
function htmlToText(html: string): string {
  const spaced = html.replace(/<br\s*\/?>|<\/(p|li|div|h\d)>/gi, "$& ");
  const text =
    typeof DOMParser === "undefined"
      ? spaced.replace(/<[^>]+>/g, " ")
      : new DOMParser().parseFromString(spaced, "text/html").body.textContent || "";
  return text.replace(/\s+/g, " ").trim();
}

/** Marker per tab: cross for exclusions, dot for policy terms, tick otherwise. */
function toneOf(label: string): FeatureTab["tone"] {
  if (/exclu/i.test(label)) return "excluded";
  if (/deductib|territor|jurisdic|overview|condition|term/i.test(label)) return "info";
  return "covered";
}

/** The design's tab order: overview, coverages, exclusions, deductibles, territory; the rest keep the API's order after. */
const TAB_ORDER = [/overview/i, /^(?!.*exclu).*cover/i, /exclu/i, /deductib/i, /territor|jurisdic/i];
function tabRank(label: string): number {
  const at = TAB_ORDER.findIndex((re) => re.test(label));
  return at < 0 ? TAB_ORDER.length : at;
}

/** Turns the API's cover groups into popup tabs with each insurer's items. Groups no insurer has are left out. */
export function coverTabs(groups: ApiCoverGroup[] | undefined, insurerIds: unknown[]): InsurerCovers {
  const asked = new Set(insurerIds.map(String));
  const tabs: FeatureTab[] = [];
  const byInsurer = new Map<string, Record<string, FeatureItem[]>>();
  bySequence(Array.isArray(groups) ? groups : []).forEach((group, g) => {
    const label = group.text?.trim();
    if (!label) return;
    const key = `cover-${group.id ?? g}`;
    const rows: FeatureItem[] = [];
    for (const item of bySequence(group.insurerCoverItems || [])) {
      const title = item.text?.trim();
      if (!title) continue;
      // An insurer's wording for this item (some items carry more than one).
      const bodies = new Map<string, string[]>();
      for (const cover of item.insurerCovers || []) {
        const id = cover.insurer?.id;
        if (id === undefined || id === null || !asked.has(String(id))) continue;
        const body = htmlToText(cover.text || "");
        bodies.set(String(id), [...(bodies.get(String(id)) || []), ...(body ? [body] : [])]);
      }
      bodies.forEach((parts, id) => {
        const own = byInsurer.get(id) || {};
        own[key] = [...(own[key] || []), { title, body: parts.join(" ") }];
        byInsurer.set(id, own);
      });
      if (bodies.size && !rows.some((r) => r.title === title)) rows.push({ title, body: "" });
    }
    if (rows.length) tabs.push({ key, label, tone: toneOf(label), items: rows });
  });
  tabs.sort((a, b) => tabRank(a.label) - tabRank(b.label));
  return { tabs, byInsurer };
}

/** The compare table's key for a cover row (CompareRow.key, QuotePolicy.compare). */
export const coverRowKey = (tabKey: string, title: string) => `${tabKey}:${title}`;

/** Key Facts rows that read the quote itself (the rest are the demo's policy lines). */
const QUOTE_FACTS = new Set(["premium", "sumInsured", "top", "purchase"]);

/** What the row the quote calls its Sum Insured means, when it has another name (WC's Policy Period, a liability limit). */
function sumInsuredBody(label: string, fallback: string | undefined): string | undefined {
  if (/period/i.test(label)) return "How long the policy runs from its start date.";
  if (/limit/i.test(label)) return "The most the policy pays.";
  return fallback;
}

/**
 * Builds the compare table from the insurers' covers: Key Facts from the quotes, then a section per cover group.
 * `sumInsuredLabel`: what these quotes call their Sum Insured.
 */
export function liveCompareView(base: CompareViewContent, tabs: FeatureTab[], sumInsuredLabel?: string): CompareViewContent {
  const [coveredTab, excludedTab = coveredTab] = base.tabs.map((t) => t.key);
  const facts = base.sections
    .filter((s) => s.rows.some((r) => r.source && QUOTE_FACTS.has(r.source)))
    .map((s) => ({
      ...s,
      rows: s.rows
        .filter((r) => r.source && QUOTE_FACTS.has(r.source))
        .map((r) => (r.source === "sumInsured" && sumInsuredLabel ? { ...r, title: sumInsuredLabel, body: sumInsuredBody(sumInsuredLabel, r.body) } : r)),
    }));
  const sections = [
    ...facts,
    ...tabs.map((t) => ({
      key: t.key,
      tab: t.tone === "excluded" ? excludedTab : coveredTab,
      title: t.label,
      tone: t.tone,
      rows: t.items.map((item) => ({ key: coverRowKey(t.key, item.title), title: item.title })),
    })),
  ];
  // A tab with nothing under it (no exclusions group) drops out.
  return { ...base, tabs: base.tabs.filter((t) => sections.some((s) => s.tab === t.key)), sections };
}
