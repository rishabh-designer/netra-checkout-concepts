import ClassicPage, { getStaticProps as classicStaticProps } from "@/pages/directors-and-officers-insurance";
import { netraProductStaticProps } from "@netra/lib/api/product-page";
import { withNetraHero } from "@netra/lib/live/product-page";

/** /directors-and-officers-insurance with the new hero (middleware.js rewrites here when the flag is on). */
export const getStaticProps = netraProductStaticProps(classicStaticProps);

export default withNetraHero(ClassicPage, "directors-and-officers-insurance");
