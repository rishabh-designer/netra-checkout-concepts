import ClassicPage, { getStaticProps as classicStaticProps } from "@/pages/machinery-loss-of-profit-insurance";
import { netraProductStaticProps } from "@netra/lib/api/product-page";
import { withNetraHero } from "@netra/lib/live/product-page";

/** /machinery-loss-of-profit-insurance with the new hero (middleware.js rewrites here when the flag is on). */
export const getStaticProps = netraProductStaticProps(classicStaticProps);

export default withNetraHero(ClassicPage, "machinery-loss-of-profit-insurance");
