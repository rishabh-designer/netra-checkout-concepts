import LeadCategoryPageTemplate from "@/component/v4/ProductPage/LeadCategoryPageTemplate";
import {
  getLeadCategoryBySlug,
  getLeadCategoriesByParent,
  getProductImmediatePurchaseStatus,
} from "@/services/productService";
import { fetchBlogPostsByProduct } from "@/utils/blogFetcher";
import {
  PRODUCT_ROUTE_BY_SHORT_NAME,
  PRODUCT_SHORT_NAME_BY_ROUTE,
  getLeadCategoryPath,
} from "@/config/productRoutes";

const parseSeoContent = (content) => {
  if (Array.isArray(content)) return content;
  try {
    return JSON.parse(content || "[]");
  } catch {
    return [];
  }
};

export async function getStaticPaths() {
  return { paths: [], fallback: "blocking" };
}

export async function getStaticProps({ params }) {
  const parentShortName = PRODUCT_SHORT_NAME_BY_ROUTE[params.productSlug];
  if (!parentShortName) return { notFound: true, revalidate: 60 };

  try {
    const { category, parent } = await getLeadCategoryBySlug({
      categorySlug: params.categorySlug,
      parentShortName,
    });

    if (!category?.id || !parent?.id) {
      return { notFound: true, revalidate: 60 };
    }

    const [recentBlogList, immediatePurchase, siblingCategories] =
      await Promise.all([
        fetchBlogPostsByProduct(parentShortName).catch(() => []),
        getProductImmediatePurchaseStatus(parent.id).catch(() => false),
        getLeadCategoriesByParent(parent.shortName).catch(() => []),
      ]);
    const pagePath = getLeadCategoryPath(parent.shortName, category.shortName);
    if (!pagePath) return { notFound: true, revalidate: 60 };

    const siteUrl = (
      process.env.NEXT_PUBLIC_SITE_URL || "https://www.bimakavach.com"
    ).replace(/\/$/, "");

    return {
      revalidate: 3600,
      props: {
        category,
        parentProduct: {
          ...parent,
          immediate_purchase: Boolean(immediatePurchase),
        },
        seoContent: parseSeoContent(category.productMeta?.meta),
        faqProduct: category.productMeta?.faq || [],
        recentBlogList,
        canonicalUrl: `${siteUrl}${pagePath}`,
        parentUrl: `${siteUrl}${PRODUCT_ROUTE_BY_SHORT_NAME[parent.shortName]}`,
        parentPath: PRODUCT_ROUTE_BY_SHORT_NAME[parent.shortName],
        relatedUrls: siblingCategories
          .filter((item) => item.id !== category.id)
          .map((item) => getLeadCategoryPath(parent.shortName, item.shortName))
          .filter(Boolean)
          .map((path) => `${siteUrl}${path}`),
        siblingProducts: siblingCategories
          .filter((item) => item.id !== category.id)
          .map((item) => ({
            id: item.id,
            name: item.name,
            shortName: item.shortName,
            description: item.description,
            enabled: item.enabled,
            productMeta: item.productMeta
              ? { breadcrumbName: item.productMeta.breadcrumbName }
              : null,
          })),
      },
    };
  } catch {
    return { notFound: true, revalidate: 60 };
  }
}

export default LeadCategoryPageTemplate;
