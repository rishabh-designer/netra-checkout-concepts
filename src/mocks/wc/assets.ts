/** Workmen's Compensation artwork: the product mark (Figma "product.icon/final",
 *  the purple variant) stands in for D&O's orange mark wherever that appears:
 *  quote cards, the feed title, Policy Details, the checkout summary, the
 *  landing flourish and the Focus hero mark. Swapped by exact string match. */
export const WC_PRODUCT_ICON = "/media/wc/product-icon.svg";

export const WC_ASSETS: Record<string, string> = {
  "/media/checkout/product-icon.png": WC_PRODUCT_ICON,
  // The landing flourish: the same mark drawn at its large size, so the
  // grain stays fine (the small icon scaled up coarsens its noise).
  "/media/do-logo.webp": "/media/wc/flourish.svg",
  "/media/plp-icon.svg": WC_PRODUCT_ICON,
};
