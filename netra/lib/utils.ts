/** Anything `cn` accepts: strings, falsy skips, `{ name: condition }` maps, nested lists. */
export type ClassValue = string | number | bigint | null | boolean | undefined | Record<string, unknown> | ClassValue[];

/** Merge conditional class names (a dependency-free stand-in for clsx). */
export function cn(...inputs: ClassValue[]): string {
  let out = "";
  for (const v of inputs) {
    if (!v) continue;
    let part = "";
    if (typeof v === "string" || typeof v === "number" || typeof v === "bigint") part = String(v);
    else if (Array.isArray(v)) part = cn(...v);
    else if (typeof v === "object") part = Object.keys(v).filter((k) => v[k]).join(" ");
    if (part) out = out ? `${out} ${part}` : part;
  }
  return out;
}

/** Formats an Indian mobile number as "xxxx xxx xxx" while typing; strips a +91 or 0 prefix. */
export function formatPhone(value: string): string {
  let d = value.replace(/\D/g, "");
  if (d.length > 10 && d.startsWith("91")) d = d.slice(2);
  else if (d.length > 10 && d.startsWith("0")) d = d.slice(1);
  d = d.slice(0, 10);
  return [d.slice(0, 4), d.slice(4, 7), d.slice(7)].filter(Boolean).join(" ");
}

/** Splits a name into two lines at the word boundary that best balances their
 *  lengths ("Royal Sundaram General Insurance" → "Royal Sundaram" / "General
 *  Insurance"). A single word stays on the first line. */
export function splitName(name: string): [string, string] {
  const words = name.trim().split(/\s+/);
  if (words.length < 2) return [name, ""];
  let best = 1;
  let bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const diff = Math.abs(words.slice(0, i).join(" ").length - words.slice(i).join(" ").length);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = i;
    }
  }
  return [words.slice(0, best).join(" "), words.slice(best).join(" ")];
}
