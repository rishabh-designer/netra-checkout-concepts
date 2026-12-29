import { useEffect, useState } from "react";
import { getCompanyListFromProbe } from "@/services/probeService";

/** One MCA registry entry in the company type-ahead. */
export interface CompanyRecord {
  /** Legal name in title case, shown as the label. */
  name: string;
  /** Name as registered with the MCA (upper case). */
  registered: string;
  /** The value saved on pick, same as the classic form sends. */
  legalName: string;
  /** CIN or LLPIN. */
  cin: string;
}

/** Minimum characters before searching (same as the classic form). */
export const COMPANY_SEARCH_MIN = 4;
const DEBOUNCE_MS = 250;
const cache = new Map<string, CompanyRecord[]>();

const titleCase = (s: string) => s.toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase());

function toRecords(list: unknown): CompanyRecord[] {
  if (!Array.isArray(list)) return [];
  return list
    .filter((item) => item?.legal_name && item?.cin_or_llp)
    .map((item) => ({
      name: titleCase(item.legal_name),
      registered: String(item.legal_name).toUpperCase(),
      legalName: item.legal_name,
      cin: item.cin_or_llp,
    }));
}

/**
 * Debounced, cached MCA company search for a typed name. `searching` is true while
 * a request is pending (debounce included), so the UI doesn't show "No result" too early.
 */
export function useCompanySearch(query: string): { records: CompanyRecord[]; searching: boolean } {
  const q = query.trim();
  const [results, setResults] = useState<{ q: string; records: CompanyRecord[] }>({ q: "", records: [] });

  useEffect(() => {
    if (q.length < COMPANY_SEARCH_MIN || cache.has(q)) return;
    let stale = false;
    const id = window.setTimeout(() => {
      getCompanyListFromProbe(q)
        .then((list: unknown) => {
          const records = toRecords(list);
          cache.set(q, records);
          if (!stale) setResults({ q, records });
        })
        .catch(() => {
          // Not cached, so a later visit retries. The typed name can still be used.
          if (!stale) setResults({ q, records: [] });
        });
    }, DEBOUNCE_MS);
    return () => {
      stale = true;
      window.clearTimeout(id);
    };
  }, [q]);

  if (q.length < COMPANY_SEARCH_MIN) return { records: [], searching: false };
  const cached = cache.get(q);
  if (cached) return { records: cached, searching: false };
  return results.q === q ? { records: results.records, searching: false } : { records: [], searching: true };
}
