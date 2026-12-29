import ClassicPage, { getStaticProps as classicStaticProps } from "@/pages/contractor-plant-and-machinery-insurance";
import { netraProductStaticProps } from "@netra/lib/api/product-page";
import { withNetraHero } from "@netra/lib/live/product-page";

/** /contractor-plant-and-machinery-insurance with the new hero (middleware.js rewrites here when the flag is on). */
export const getStaticProps = netraProductStaticProps(classicStaticProps);

export default withNetraHero(ClassicPage, "contractor-plant-and-machinery-insurance");
