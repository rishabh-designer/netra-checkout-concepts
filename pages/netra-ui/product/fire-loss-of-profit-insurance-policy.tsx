import ClassicPage, { getStaticProps as classicStaticProps } from "@/pages/fire-loss-of-profit-insurance-policy";
import { netraProductStaticProps } from "@netra/lib/api/product-page";
import { withNetraHero } from "@netra/lib/live/product-page";

/** /fire-loss-of-profit-insurance-policy with the new hero (middleware.js rewrites here when the flag is on). */
export const getStaticProps = netraProductStaticProps(classicStaticProps);

export default withNetraHero(ClassicPage, "fire-loss-of-profit-insurance-policy");
