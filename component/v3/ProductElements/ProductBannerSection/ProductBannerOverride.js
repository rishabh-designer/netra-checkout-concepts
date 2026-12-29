import { createContext } from "react";

/**
 * Lets a page swap in its own product hero (same props) while keeping the rest
 * of the classic product page. Landing pages (isLp) keep the classic hero.
 */
/** @type {import("react").Context<import("react").ComponentType<any> | null>} */
const ProductBannerOverride = createContext(null);

export default ProductBannerOverride;
