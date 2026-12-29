import {
  PRODUCT_SHORT_NAME_BY_ROUTE,
  getLeadCategoryPath,
} from "@/config/productRoutes";
import {
  getLeadCategoriesByParent,
  getProductsByShortName,
} from "@/services/productService";
import { getPageLastModified } from "@/utils/seoDate";

const DEFAULT_SITE_URL = "https://www.bimakavach.com";

const STATIC_SITEMAP_ENTRIES = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/about/", changefreq: "monthly", priority: "0.7" },
  { path: "/blog/", changefreq: "daily", priority: "0.8" },
  { path: "/claims/", changefreq: "monthly", priority: "0.8" },
  { path: "/contact/", changefreq: "monthly", priority: "0.7" },
  { path: "/faq/", changefreq: "monthly", priority: "0.6" },
  { path: "/resources/", changefreq: "weekly", priority: "0.7" },
  {
    path: "/dashboard/login/",
    changefreq: "yearly",
    priority: "0.4",
  },
  {
    path: "/general-liability-insurance/",
    changefreq: "monthly",
    priority: "0.9",
  },
  {
    path: "/public-liability-insurance/",
    changefreq: "monthly",
    priority: "0.9",
  },
  {
    path: "/product-liability-insurance/",
    changefreq: "monthly",
    priority: "0.9",
  },
  {
    path: "/professional-indemnity-insurance/",
    changefreq: "monthly",
    priority: "0.9",
  },
  {
    path: "/errors-and-omissions-insurance/",
    changefreq: "monthly",
    priority: "0.9",
  },
  {
    path: "/directors-and-officers-insurance/",
    changefreq: "monthly",
    priority: "0.9",
  },
  {
    path: "/commercial-crime-insurance/",
    changefreq: "monthly",
    priority: "0.9",
  },
  {
    path: "/fire-and-burglary-insurance/",
    changefreq: "monthly",
    priority: "0.9",
  },
  {
    path: "/fire-loss-of-profit-insurance-policy/",
    changefreq: "monthly",
    priority: "0.9",
  },
  {
    path: "/office-package-insurance/",
    changefreq: "monthly",
    priority: "0.9",
  },
  {
    path: "/contractor-all-risk-policy/",
    changefreq: "monthly",
    priority: "0.9",
  },
  {
    path: "/contractor-plant-and-machinery-insurance/",
    changefreq: "monthly",
    priority: "0.9",
  },
  {
    path: "/erection-all-risk-insurance/",
    changefreq: "monthly",
    priority: "0.9",
  },
  {
    path: "/machinery-breakdown-insurance/",
    changefreq: "monthly",
    priority: "0.9",
  },
  {
    path: "/machinery-loss-of-profit-insurance/",
    changefreq: "monthly",
    priority: "0.9",
  },
  {
    path: "/marine-insurance/",
    changefreq: "monthly",
    priority: "0.9",
  },
  {
    path: "/marine-open-policy/",
    changefreq: "monthly",
    priority: "0.9",
  },
  {
    path: "/single-transit-policy/",
    changefreq: "monthly",
    priority: "0.9",
  },
  {
    path: "/sales-turnover-policy/",
    changefreq: "monthly",
    priority: "0.9",
  },
  {
    path: "/group-health-insurance/",
    changefreq: "monthly",
    priority: "0.9",
  },
  {
    path: "/group-personal-accident-insurance/",
    changefreq: "monthly",
    priority: "0.9",
  },
  {
    path: "/workmens-compensation-insurance/",
    changefreq: "monthly",
    priority: "0.9",
  },
  {
    path: "/cyber-insurance/",
    changefreq: "monthly",
    priority: "0.9",
  },
  {
    path: "/privacy-policy/",
    changefreq: "yearly",
    priority: "0.3",
  },
  {
    path: "/terms-and-conditions/",
    changefreq: "yearly",
    priority: "0.3",
  },
  {
    path: "/Grievance_Redressal.pdf",
    changefreq: "yearly",
    priority: "0.3",
  },
];

const PRODUCT_SHORT_NAME_BY_PATH = {
  ...Object.fromEntries(
    Object.entries(PRODUCT_SHORT_NAME_BY_ROUTE).map(
      ([route, shortName]) => [`/${route}/`, shortName]
    )
  ),
  "/errors-and-omissions-insurance/": "E&O",
};

const escapeXml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const createUrlXml = ({ loc, lastmod, changefreq, priority }) => `  <url>
    <loc>${escapeXml(loc)}</loc>
${lastmod ? `    <lastmod>${escapeXml(lastmod)}</lastmod>\n` : ""}    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;

const createSitemapXml = (entries) => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map(createUrlXml).join("\n")}
</urlset>`;

const getLeadCategoryEntries = async () => {
  const parentShortNames = [...new Set(Object.values(PRODUCT_SHORT_NAME_BY_ROUTE))];
  const results = await Promise.allSettled(
    parentShortNames.map(async (parentShortName) => {
      const categories = await getLeadCategoriesByParent(parentShortName);

      return (categories || [])
        .filter((category) => category?.enabled === true)
        .map((category) => ({
          path: getLeadCategoryPath(parentShortName, category.shortName),
          lastmod: getPageLastModified(category),
          changefreq: "monthly",
          priority: "0.8",
        }))
        .filter((entry) => entry.path);
    })
  );

  return {
    entries: results.flatMap((result) =>
      result.status === "fulfilled" ? result.value : []
    ),
    hasFetchErrors: results.some((result) => result.status === "rejected"),
  };
};

const getProductLastModifiedByPath = async () => {
  const results = await Promise.allSettled(
    Object.entries(PRODUCT_SHORT_NAME_BY_PATH).map(
      async ([path, productShortName]) => {
        const products = await getProductsByShortName(productShortName);
        return [path, getPageLastModified(products?.[0])];
      }
    )
  );

  return {
    lastModifiedByPath: new Map(
      results.flatMap((result) =>
        result.status === "fulfilled" ? [result.value] : []
      )
    ),
    hasFetchErrors: results.some((result) => result.status === "rejected"),
  };
};

export async function getServerSideProps({ res }) {
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL
  ).replace(/\/+$/, "");
  const [leadCategoryResult, productLastModifiedResult] = await Promise.all([
    getLeadCategoryEntries(),
    getProductLastModifiedByPath(),
  ]);
  const staticEntries = STATIC_SITEMAP_ENTRIES.map((entry) => ({
    ...entry,
    lastmod: productLastModifiedResult.lastModifiedByPath.get(entry.path),
  }));

  const entriesByUrl = new Map(
    [...staticEntries, ...leadCategoryResult.entries].map((entry) => {
      const loc = `${siteUrl}${entry.path}`;
      return [loc, { ...entry, loc }];
    })
  );
  const sitemap = createSitemapXml([...entriesByUrl.values()]);

  res.statusCode = 200;
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader(
    "Cache-Control",
    leadCategoryResult.hasFetchErrors || productLastModifiedResult.hasFetchErrors
      ? "public, s-maxage=60, stale-while-revalidate=86400"
      : "public, s-maxage=3600, stale-while-revalidate=86400"
  );
  res.end(sitemap);

  return { props: {} };
}

export default function Sitemap() {
  return null;
}
