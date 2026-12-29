import ClassicPage, { getStaticProps as classicStaticProps } from "@/pages/single-transit-policy";
import { netraProductStaticProps } from "@netra/lib/api/product-page";
import { withNetraHero } from "@netra/lib/live/product-page";

/** /single-transit-policy with the new hero (middleware.js rewrites here when the flag is on). */
export const getStaticProps = netraProductStaticProps(classicStaticProps);

export default withNetraHero(ClassicPage, "single-transit-policy");
