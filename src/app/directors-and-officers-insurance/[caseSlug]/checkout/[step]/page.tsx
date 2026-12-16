import { CHECKOUT_STEPS, ProductCheckoutPage } from "@/components/features/product-routes/ProductCheckoutPage";

export function generateStaticParams() {
  return CHECKOUT_STEPS.map((step) => ({ step }));
}

/** Checkout (Billing → Verification → Review), one URL per step (shared: <ProductCheckoutPage>). */
export default async function CheckoutPage({ params }: { params: Promise<{ caseSlug: string; step: string }> }) {
  const { caseSlug, step } = await params;
  return <ProductCheckoutPage product="do" caseSlug={caseSlug} step={step} />;
}
