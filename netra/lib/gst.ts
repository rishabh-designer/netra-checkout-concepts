/** GST on general insurance premiums. */
export const GST_RATE = 0.18;

export interface Amounts {
  premium: number;
  gst: number;
  /** Only when the insurer charges it: already in the total, with a row of its own. */
  stampDuty?: number;
  total: number;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** A usable amount: a finite number, or a numeric string. Empty, null and junk are missing (0 is kept). */
export function amountOf(value: unknown): number | undefined {
  if (value === null || value === undefined || value === "") return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

export const addGst = (premium: number): Amounts => {
  const gst = round2(premium * GST_RATE);
  return { premium, gst, total: round2(premium + gst) };
};

export const splitGst = (total: number): Amounts => {
  const premium = round2(total / (1 + GST_RATE));
  return { premium, gst: round2(total - premium), total };
};

/**
 * Premium, GST and total from whatever the API gave: both parts as given
 * (GST may be 0), else the missing one worked out at GST_RATE. Null when
 * there is no amount at all. Stamp duty, when charged, is its own part of the total.
 */
export function amountsFrom(given: { premium?: unknown; gst?: unknown; total?: unknown; stampDuty?: unknown }): Amounts | null {
  const duty = amountOf(given.stampDuty) ?? 0;
  if (duty > 0) {
    const total = amountOf(given.total);
    const rest = amountsFrom({ premium: given.premium, gst: given.gst, total: total === undefined ? undefined : round2(total - duty) });
    return rest && { ...rest, stampDuty: duty, total: total ?? round2(rest.total + duty) };
  }
  const premium = amountOf(given.premium);
  const gst = amountOf(given.gst);
  const total = amountOf(given.total);
  if (premium !== undefined && gst !== undefined) return { premium, gst, total: total ?? round2(premium + gst) };
  if (premium !== undefined && total !== undefined) return { premium, gst: round2(total - premium), total };
  if (total !== undefined) return splitGst(total);
  if (premium !== undefined) return addGst(premium);
  return null;
}
