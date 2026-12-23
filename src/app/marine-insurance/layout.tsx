import type { ReactNode } from "react";
import type { Metadata } from "next";
import { getProduct } from "@/lib/products";

const product = getProduct("marine");

/** The product's own tab title and description (the root layout's are the fallback). */
export const metadata: Metadata = {
  title: product.metaTitle,
  description: product.metaDescription,
};

export default function ProductLayout({ children }: { children: ReactNode }) {
  return children;
}
