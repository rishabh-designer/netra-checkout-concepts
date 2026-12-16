import { notFound, redirect } from "next/navigation";
import { getCheckoutContent } from "@/lib/api/checkout";
import { getQuotesPageContent } from "@/lib/api/quotesPage";
import { productHref, quotesHref, type ProductId } from "@/lib/products";
import { CheckoutView } from "@/components/features/checkout/CheckoutView";
import type { CheckoutStepId } from "@/types/checkout";

export const CHECKOUT_STEPS: CheckoutStepId[] = ["billing", "verification", "review"];

export interface ProductCheckoutPageProps {
  product: ProductId;
  caseSlug: string;
  step: string;
}

/** A product's checkout steps: its own (Workmen's Compensation's Primary →
 *  Project → Company → KYC → Review), else D&O's. */
export async function checkoutStepsFor(product: ProductId): Promise<CheckoutStepId[]> {
  const content = await getCheckoutContent(product);
  return content.paths?.steps ?? CHECKOUT_STEPS;
}

/**
 * ProductCheckoutPage — Checkout (Billing → Verification → Review; WC has its own steps), one URL
 * per step so browser back/forward walk the journey. Server Component:
 * fetches the checkout copy and a fallback quote (the first priced Case C
 * quote, for cold opens), then hands off to the client <CheckoutView>, which
 * reads the chosen quote + flow values.
 * Usage: <ProductCheckoutPage product="wc" caseSlug="case-c" step="billing" />
 */
export async function ProductCheckoutPage({ product, caseSlug, step }: ProductCheckoutPageProps) {
  const basePath = productHref(product, `/${caseSlug}/checkout`);
  const [content, quotes] = await Promise.all([getCheckoutContent(product), getQuotesPageContent(product)]);
  const steps = content.paths?.steps ?? CHECKOUT_STEPS;
  // D&O: Company and KYC were their own steps; they're Verification now.
  if (!content.paths && (step === "company" || step === "kyc")) redirect(`${basePath}/verification`);
  if (!steps.includes(step as CheckoutStepId)) notFound();
  const fallbackQuote = quotes.feed.quotes.find((q) => q.price) ?? quotes.feed.quotes[0];
  return (
    <CheckoutView
      step={step as CheckoutStepId}
      steps={steps}
      basePath={basePath}
      quotesHref={quotesHref(product, caseSlug)}
      content={content}
      fallbackQuote={fallbackQuote}
    />
  );
}
