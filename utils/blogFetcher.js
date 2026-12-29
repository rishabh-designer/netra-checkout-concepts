import dayjs from "dayjs";

const WORDS_PER_MINUTE = 200;

export const BLOG_CATEGORY_ID_BY_PRODUCT_SHORT_NAME = Object.freeze({
  "D&O": "34",
  PII: "6",
  "E&O": "6",
  Public: "40",
  CGL: "7",
  Product_Liability: "27",
  Cyber: "33",
  Crime: "32",
  WC: "29",
  Fire: "11",
  CAR: "30",
  EAR: "25",
  CPM: "16",
  STP: "17",
  STOP: "19",
  Marine: "5",
  MOP: "18",
  MLOP: "37",
  MBD: "13",
  FLOP: "12",
  GPA: "21",
  GHI: "20",
  OFFICE: "38",
});

const NORMALIZED_BLOG_CATEGORY_ID_BY_PRODUCT_SHORT_NAME = Object.fromEntries(
  Object.entries(BLOG_CATEGORY_ID_BY_PRODUCT_SHORT_NAME).map(
    ([shortName, categoryId]) => [shortName.toLowerCase(), categoryId]
  )
);

export const getBlogCategoryIdByProduct = (productShortName) =>
  NORMALIZED_BLOG_CATEGORY_ID_BY_PRODUCT_SHORT_NAME[
    String(productShortName || "").toLowerCase()
  ] || null;

const stripHtml = (html = "") => html.replace(/<[^>]*>/g, " ");

const calcReadTime = (html = "") => {
  if (!html) return "";
  const words = stripHtml(html).trim().split(/\s+/).filter(Boolean).length;
  if (!words) return "";
  const minutes = Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
  return `${minutes} MIN`;
};

/**
 * Fetch blog posts from WordPress API with error handling
 * @param {string} category - WordPress category ID
 * @returns {Promise<Array>} Array of formatted blog posts
 */
export async function fetchBlogPosts(category) {
  let posts = [];

  try {
    const res = await fetch(
      `https://www.bimakavach.com/blog/wp-json/wp/v2/posts?categories=${category}&_embed=true`,
      {
        next: { revalidate: 3600 },
        timeout: 5000,
      }
    );

    if (res.ok) {
      const rawData = await res.json();
      posts =
        rawData?.map((post) => ({
          imgSrc: post.yoast_head_json?.og_image?.[0]?.url || "",
          title: post.yoast_head_json?.title || post.title?.rendered || "",
          description: post.yoast_head_json?.og_description || "",
          date: dayjs(post.date).format("DD MMM, YYYY"),
          author: post._embedded?.author?.[0]?.name || "",
          readTime: calcReadTime(post.content?.rendered),
          url: post.yoast_head_json?.og_url || post.link || "",
        })) || [];
    } else {
      console.warn(`Failed to fetch blog posts for category ${category}, status:`, res.status);
    }
  } catch (error) {
    console.warn(`Error fetching blog posts for category ${category}:`, error.message);
  }

  return posts;
}

export async function fetchBlogPostsByProduct(productShortName) {
  const categoryId = getBlogCategoryIdByProduct(productShortName);
  if (!categoryId) return [];

  return fetchBlogPosts(categoryId);
}
