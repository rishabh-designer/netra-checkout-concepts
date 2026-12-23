/** Product marks (Figma "product.icon/final", one colour per product). D&O's
 *  content carries the two paths below; every other product swaps them for its
 *  own by exact string match. `-large` is the landing flourish: the same mark
 *  exported at its drawn size, so the grain stays fine. */
export const DO_ICON = "/media/products/do.png";
export const DO_ICON_LARGE = "/media/products/do-large.png";

export function productAssets(id: string): Record<string, string> {
  return {
    [DO_ICON]: `/media/products/${id}.png`,
    [DO_ICON_LARGE]: `/media/products/${id}-large.png`,
  };
}
