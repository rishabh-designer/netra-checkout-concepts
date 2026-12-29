/** Inline "ghost text" autocomplete for fields, using data we already know (pincode, place, email domain). */

export interface CompletionContext {
  pincode?: string;
  /** e.g. "Kolkata, West Bengal". */
  place?: string;
  /** Domain of the email on file, e.g. "example.com". */
  emailDomain?: string;
}

const MAIL_DOMAINS = ["gmail.com", "outlook.com", "yahoo.com"];

/** Possible completions for a field, most likely first. */
export function completionsFor(key: string, ctx: CompletionContext): string[] {
  if (key === "email") return (ctx.emailDomain ? [ctx.emailDomain] : MAIL_DOMAINS).map((d) => `@${d}`);
  if (key === "address") {
    const [city, state] = (ctx.place ?? "").split(",").map((s) => s.trim());
    const pin = ctx.pincode?.trim() ?? "";
    // Shortest useful form ("Kolkata, 700029") first, then longer ones.
    return [city && pin && `${city}, ${pin}`, city && state && pin && `${city}, ${state} ${pin}`, state && pin && `${state} ${pin}`, city, state].filter(
      (s): s is string => !!s,
    );
  }
  return [];
}

/**
 * Finds the ghost text for `value`: the rest of the first phrase that the
 * last typed word starts. Needs 2+ letters (or just "@"). `accept` is the
 * value with that word replaced by the full phrase.
 */
export function ghostFor(value: string, phrases: string[]): { ghost: string; accept: string } | null {
  if (!value || !phrases.length) return null;
  const starts = [0];
  for (let i = 1; i < value.length; i++) {
    if (/[\s,]/.test(value[i - 1]) && !/[\s,]/.test(value[i])) starts.push(i);
    if (value[i] === "@") starts.push(i);
  }
  for (const i of starts) {
    const fragment = value.slice(i);
    if (fragment.length < (fragment.startsWith("@") ? 1 : 2)) continue;
    const lower = fragment.toLowerCase();
    const phrase = phrases.find((p) => p.length > fragment.length && p.toLowerCase().startsWith(lower));
    if (phrase) return { ghost: phrase.slice(fragment.length), accept: value.slice(0, i) + phrase };
  }
  return null;
}
