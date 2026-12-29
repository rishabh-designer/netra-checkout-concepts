/** A saved L1 answer, as returned by the site's API. */
export interface ScoredAnswer {
  answerText?: string | string[];
  question?: { leadSchemaName?: string; questionLabel?: string };
}

/* Match by lead schema name (D&O), or else by question wording so other products count too. */
const CLAIMS = { schema: "mx_Claims_History", label: /claim|incident/i };
const EXISTING = { schema: "mx_Existing_Insurance_Policy", label: /existing|current(ly)? .*polic/i };
const TURNOVER = { schema: "mx_Annual_Turnover", label: /turnover|revenue/i };

const BASE = 72;
const CLAIMS_PENALTY = 15;
const EXISTING_BONUS = 3;
/* Max points for company size: ₹50 Cr adds ~7, ₹500 Cr the full 10. */
const SIZE_MAX = 10;

function textOf(answers: ScoredAnswer[], q: { schema: string; label: RegExp }): string {
  const hit =
    answers.find((a) => a.question?.leadSchemaName === q.schema) ??
    answers.find((a) => q.label.test(a.question?.questionLabel || ""));
  const raw = hit?.answerText;
  const text = Array.isArray(raw) ? raw.join(" ") : raw || "";
  try {
    return String(JSON.parse(text));
  } catch {
    return text;
  }
}

/* Lower bound of a turnover band in crores: "₹50 Cr to ₹250 Cr" → 50, "Up to ₹75 Lacs" → 0.75. */
function crores(text: string): number | undefined {
  const m = text.replace(/,/g, "").match(/([\d.]+)\s*(cr|crore|lac|lakh|l\b)/i);
  if (!m) return undefined;
  const n = parseFloat(m[1]);
  return /^cr/i.test(m[2]) ? n : n / 100;
}

/**
 * Business Health score (e.g. "78.4") estimated from the saved answers.
 * Temporary until the scoring API exists; async so it can be swapped in
 * without changing callers.
 */
export async function predictBusinessScore(answers: ScoredAnswer[] | undefined): Promise<string> {
  const list = answers || [];
  let score = BASE;
  if (/^yes/i.test(textOf(list, CLAIMS))) score -= CLAIMS_PENALTY;
  if (/^yes/i.test(textOf(list, EXISTING))) score += EXISTING_BONUS;
  const cr = crores(textOf(list, TURNOVER));
  if (cr !== undefined) score += Math.min(SIZE_MAX, Math.log10(cr + 1) * 4);
  return Math.max(40, Math.min(95, score)).toFixed(1);
}
