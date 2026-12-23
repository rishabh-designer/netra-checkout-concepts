import { ProductCheckoutPage, checkoutStepsFor } from "@/components/features/product-routes/ProductCheckoutPage";

export async function generateStaticParams() {
  return (await checkoutStepsFor("fire")).map((step) => ({ step }));
}

/** Checkout (Primary → Property → Company → KYC → Review), one URL per step (shared: <ProductCheckoutPage>). */
export default async function CheckoutPage({ params }: { params: Promise<{ caseSlug: string; step: string }> }) {
  const { caseSlug, step } = await params;
  return <ProductCheckoutPage product="fire" caseSlug={caseSlug} step={step} />;
}
