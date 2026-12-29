import ClassicPage, { getStaticProps as classicStaticProps } from "@/pages/contractor-all-risk-policy";
import { netraProductStaticProps } from "@netra/lib/api/product-page";
import { withNetraHero } from "@netra/lib/live/product-page";

/** /contractor-all-risk-policy with the new hero (middleware.js rewrites here when the flag is on). */
export const getStaticProps = netraProductStaticProps(classicStaticProps);

export default withNetraHero(ClassicPage, "contractor-all-risk-policy");
