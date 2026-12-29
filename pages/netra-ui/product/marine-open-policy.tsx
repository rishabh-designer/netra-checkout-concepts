import ClassicPage, { getStaticProps as classicStaticProps } from "@/pages/marine-open-policy";
import { netraProductStaticProps } from "@netra/lib/api/product-page";
import { withNetraHero } from "@netra/lib/live/product-page";

/** /marine-open-policy with the new hero (middleware.js rewrites here when the flag is on). */
export const getStaticProps = netraProductStaticProps(classicStaticProps);

export default withNetraHero(ClassicPage, "marine-open-policy");
