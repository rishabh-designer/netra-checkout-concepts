import ClassicPage, { getStaticProps as classicStaticProps } from "@/pages/professional-indemnity-insurance";
import { netraProductStaticProps } from "@netra/lib/api/product-page";
import { withNetraHero } from "@netra/lib/live/product-page";

/** /professional-indemnity-insurance with the new hero (middleware.js rewrites here when the flag is on). */
export const getStaticProps = netraProductStaticProps(classicStaticProps);

export default withNetraHero(ClassicPage, "professional-indemnity-insurance");
