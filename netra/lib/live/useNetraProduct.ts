/**
 * Whether this journey's product uses the new UI (see NETRA_LIVE_ROUTES in lib/ui-flag.ts).
 * Flow pages share one URL for all products, so they use this to pick new or classic UI.
 * Returns undefined on the first render, because StateContext restores the product afterwards.
 */
import { useContext, useEffect, useState } from "react";
import StateContext from "@/StateContext";
import { isNetraProduct } from "@netra/lib/ui-flag";
import { CLASSIC_KEYS, isRecord, readClassic } from "@netra/lib/storage";

type Product = { shortName?: string } | null;

/** The product StateContext saved to the session. */
const sessionProduct = (): Product => readClassic(CLASSIC_KEYS.currentProduct, isRecord);

export function useNetraProduct(): boolean | undefined {
  const { currentProduct } = useContext(StateContext) as { currentProduct?: Product };
  const [stored, setStored] = useState<Product | undefined>(undefined);
  useEffect(() => setStored(sessionProduct()), []);

  const product = currentProduct?.shortName ? currentProduct : stored;
  if (product === undefined) return undefined;
  return isNetraProduct(product);
}
