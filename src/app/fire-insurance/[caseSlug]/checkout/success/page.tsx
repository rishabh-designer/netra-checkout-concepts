import { ProductCheckoutSuccessPage } from "@/components/features/product-routes/ProductCheckoutSuccessPage";

/** Checkout (Success), after Pay on Review (shared: <ProductCheckoutSuccessPage>). */
export default async function CheckoutSuccessPage({ params }: { params: Promise<{ caseSlug: string }> }) {
  const { caseSlug } = await params;
  return <ProductCheckoutSuccessPage product="fire" caseSlug={caseSlug} />;
}
