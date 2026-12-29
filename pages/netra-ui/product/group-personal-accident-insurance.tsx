import ClassicPage, { getStaticProps as classicStaticProps } from "@/pages/group-personal-accident-insurance";
import { netraProductStaticProps } from "@netra/lib/api/product-page";
import { withNetraHero } from "@netra/lib/live/product-page";

/** /group-personal-accident-insurance with the new hero (middleware.js rewrites here when the flag is on). */
export const getStaticProps = netraProductStaticProps(classicStaticProps);

export default withNetraHero(ClassicPage, "group-personal-accident-insurance");
