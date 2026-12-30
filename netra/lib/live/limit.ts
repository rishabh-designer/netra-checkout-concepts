/** What checkout and the success page show as the cover amount ("Limit of Liability"). */
export interface LimitLine {
  label: string;
  value: string;
}

/** An amount worth showing: not empty, not zero, not a placeholder. Never guessed. */
export function cleanAmount(value: unknown): string | null {
  if (typeof value !== "string" && typeof value !== "number") return null;
  const text = String(value).trim();
  if (!text || /^(null|undefined|nan|n\/a|na|-|—|–)$/i.test(text)) return null;
  const digits = text.replace(/[^0-9.]/g, "");
  if (digits && Number(digits) === 0) return null;
  // Words with no number in them ("Select") are not an amount.
  if (!/\d/.test(text)) return null;
  return text;
}

/**
 * The line for the summary: `sources` in order of preference (the first with a usable amount wins), each with its
 * own label. None usable: no line.
 */
export function limitLine(sources: { value: unknown; label?: string }[], fallbackLabel: string): LimitLine | undefined {
  for (const { value, label } of sources) {
    const amount = cleanAmount(value);
    // The backend sends "5 Cr"; show it as the quotes do ("₹5 Cr").
    if (amount) return { label: label?.trim() || fallbackLabel, value: /^\d/.test(amount) ? `₹${amount}` : amount };
  }
  return undefined;
}
