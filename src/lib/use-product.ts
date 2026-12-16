"use client";

import { usePathname } from "next/navigation";
import { getProduct, productFromPath, type Product } from "@/lib/products";

/** The product of the current route (D&O off any product route). */
export function useProduct(): Product {
  return getProduct(productFromPath(usePathname()));
}
