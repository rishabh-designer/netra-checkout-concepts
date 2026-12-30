/** Converts the site's selected quote (StateContext.selectedQuote) for the new checkout and success screens. */
import type { QuoteCardData } from "@netra/types/quotesPage";
import { addGst, amountOf, amountsFrom, type Amounts } from "@netra/lib/gst";

/* eslint-disable @typescript-eslint/no-explicit-any -- the site's quote objects are untyped JS */
type Any = any;

export function quoteCard(selected: Any, product: Any): QuoteCardData | null {
  const insurer = selected?.insurer;
  if (!insurer) return null;
  return {
    id: selected.quote_item_uuid || `insurer-${insurer.id}`,
    insurer: insurer.fullName || insurer.name || "",
    logoSrc: insurer.image || "",
    sumInsured: selected.helpTextValue || "",
    sumInsuredLabel: selected.helpText || undefined,
    productIconSrc: product?.image,
    immediate: !!selected.isImmediatePurchaseAvailable,
    coverages: (selected.starFeatures || selected.starFeature || []).map((f: Any) => f.name).filter(Boolean),
  };
}

/** Premium, GST and total: from the insurer's order on Review, otherwise the quote's premium plus GST. */
export function checkoutAmounts(selected: Any, order: Any, onReview: boolean): Amounts {
  const fromOrder =
    onReview && order
      ? amountsFrom({ premium: amountOf(order.net_premium) ?? order.premium, gst: order.gst, stampDuty: order.stamp_duty ?? order.stampDuty, total: order.total_premium })
      : null;
  return fromOrder ?? addGst(amountOf(selected?.premium) ?? 0);
}

/** The product lines until the product is known. */
export const PRODUCT_FALLBACK: [string, string] = ["Your", "Policy"];

/** "Directors and Officers Insurance" → ["Directors and Officers", "Insurance"]. */
export function productLines(name: string | undefined, fallback: [string, string]): [string, string] {
  const words = (name || "").trim().split(/\s+/).filter(Boolean);
  if (words.length < 2) return name ? [name, ""] : fallback;
  return [words.slice(0, -1).join(" "), words[words.length - 1]];
}
