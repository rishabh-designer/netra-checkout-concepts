import type { CheckoutField, CheckoutValidator } from "@/types/checkout";
import type { FieldStatus } from "@/components/ui/InteractiveInput";

const RULES: Record<CheckoutValidator, (v: string) => boolean> = {
  phone: (v) => v.replace(/\D/g, "").length === 10,
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
  pincode: (v) => /^[1-9]\d{5}$/.test(v.trim()),
  gstin: (v) => /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(v.trim()),
  pan: (v) => /^[A-Z]{5}\d{4}[A-Z]$/.test(v.trim()),
  percent: (v) => /^(100|[1-9]?\d)$/.test(v.trim()),
  date: (v) => {
    const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(v.trim());
    if (!m) return false;
    const [d, mo, y] = [Number(m[1]), Number(m[2]), Number(m[3])];
    const date = new Date(y, mo - 1, d);
    return date.getMonth() === mo - 1 && date.getDate() === d && y >= 1900 && date <= new Date();
  },
};

/** DD/MM/YYYY as it's typed: digits only, slashes added. */
export function formatDate(v: string): string {
  const d = v.replace(/\D/g, "").slice(0, 8);
  return [d.slice(0, 2), d.slice(2, 4), d.slice(4)].filter(Boolean).join("/");
}

/** Whether a filled value passes its format rule (empty values pass). */
export function passesRule(rule: CheckoutValidator, value: string): boolean {
  return !value.trim() || RULES[rule](value);
}

/** The validation message for a filled value, or null when it's fine (or empty).
 *  Messages come from content (`validationMessages`). */
export function validateField(
  field: CheckoutField,
  value: string,
  messages: Record<CheckoutValidator, string>,
): string | null {
  if (!field.validate || !value.trim()) return null;
  return RULES[field.validate](value) ? null : messages[field.validate];
}

/**
 * The status a checkout field shows, mirroring the quote modal: empty until
 * filled; a system value keeps its seeded tone (verified / success / fuzzy /
 * userFilled) until the user edits it, after which it reads as confirmed
 * (success). Fuzzy guesses therefore turn green once corrected.
 */
export function statusFor(field: CheckoutField, value: string, seed: string, manual = false): FieldStatus {
  if (!value.trim()) return "empty";
  if (manual || field.status === "empty") return "success";
  if (value !== seed) return "success";
  return field.status;
}

/** The Place of Incorporation a valid pincode points to, or null. */
export function placeForPincode(pin: string, table: [string, string][]): string | null {
  const v = pin.trim();
  if (!RULES.pincode(v)) return null;
  return table.find(([prefix]) => v.startsWith(prefix))?.[1] ?? null;
}

/** A quote price ("₹10,000") as premium + GST at `rate`. By default the
 *  price is the GST-inclusive total and is split; with `includesGst` false
 *  it is the premium, and GST (to the paisa) is added on top. */
export function splitPrice(price: string, rate: number, includesGst = true): { premium: number; gst: number; total: number } {
  const p = Number(price.replace(/[^\d]/g, "")) || 0;
  if (!includesGst) {
    const gst = Math.round(p * rate * 100) / 100;
    return { premium: p, gst, total: Math.round((p + gst) * 100) / 100 };
  }
  const premium = Math.round(p / (1 + rate));
  return { premium, gst: p - premium, total: p };
}

/** ₹ with Indian digit grouping ("₹8,475"); paise, when there are any,
 *  always to two places ("₹110.90"). */
export function formatInr(n: number): string {
  const paise = !Number.isInteger(n);
  return `₹${n.toLocaleString("en-IN", paise ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : undefined)}`;
}
