/**
 * The Quotes page's welcome popup (score or NetraBot) shows once per quote flow: not again on
 * a return, a reload or Edit Details. Kept per quote_uuid for this tab's session, so a new
 * quote (a new flow) shows it again.
 */
const KEY = "netra_intro_seen";

function read(): string[] {
  try {
    const v: unknown = JSON.parse(window.sessionStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function isIntroSeen(flow: string | undefined): boolean {
  if (!flow || typeof window === "undefined") return false;
  return read().includes(flow);
}

export function markIntroSeen(flow: string | undefined): void {
  if (!flow || typeof window === "undefined") return;
  try {
    const seen = read();
    // The last few flows are enough.
    if (!seen.includes(flow)) window.sessionStorage.setItem(KEY, JSON.stringify([...seen, flow].slice(-20)));
  } catch {
    // Storage full or blocked: the popup may show again, which is harmless.
  }
}
