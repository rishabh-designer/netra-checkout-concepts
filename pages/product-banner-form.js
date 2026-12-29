import Head from "next/head";
import { useContext, useEffect, useState } from "react";
import { useRouter } from "next/router";

import L1QuestionContext from "@/ContextAPI/L1Question";
import StateContext from "@/StateContext";
import L1QuestionForm from "@/component/L1QuestionForm";
import ProductBannerForm from "@/component/v3/ProductElements/ProductBannerForm";
import { getProductDetailsWithImmediatePurchase } from "@/services/productService";
import { fetchBlogPosts } from "@/utils/blogFetcher";

import style from "@/styles/ProductBannerFormPage.module.css";

const CATEGORY_CONFIG = {
  5: { productShortName: "Marine", title: "Marine Insurance", cover: "25 Lakh", startingPrice: "7,000" },
  6: {
    productShortName: "E&O",
    title: "Errors and Omissions Insurance",
    cover: "25 Lakh",
    startingPrice: "10,000",
    variants: {
      PII: { productShortName: "PII", title: "Professional Indemnity Insurance", cover: "25 Lakh", startingPrice: "10,000" },
    },
  },
  7: { productShortName: "CGL", title: "Commercial General Liability Insurance", cover: "25 Lakh", startingPrice: "3,000" },
  11: { productShortName: "Fire", title: "Fire Insurance", cover: "50 Lakh", startingPrice: "2,100" },
  12: { productShortName: "FLOP", title: "Fire Loss of Profit Insurance", cover: "50 Lakh", startingPrice: "7,000" },
  13: { productShortName: "MBD", title: "Machinery Breakdown Insurance", cover: "50 Lakh", startingPrice: "7,000" },
  16: { productShortName: "CPM", title: "Contractors Plant and Machinery Insurance", cover: "1 Crore", startingPrice: "4,500" },
  17: { productShortName: "STP", title: "Single Transit Policy" },
  18: { productShortName: "MOP", title: "Marine Open Policy" },
  19: { productShortName: "STOP", title: "Sales Turnover Policy" },
  20: { productShortName: "GHI", title: "Group Health Insurance" },
  21: { productShortName: "GPA", title: "Group Personal Accident Insurance" },
  25: { productShortName: "EAR", title: "Erection All Risk Insurance", cover: "1 Crore", startingPrice: "4,500" },
  27: { productShortName: "Product_Liability", title: "Product Liability Insurance", cover: "25 Lakh", startingPrice: "4,000" },
  29: { productShortName: "WC", title: "Workmen’s Compensation Insurance", cover: "15 Lakh", startingPrice: "1,200" },
  30: { productShortName: "CAR", title: "Contractors All Risk Policy", cover: "1 Crore", startingPrice: "4,500" },
  32: { productShortName: "Crime", title: "Crime Insurance", cover: "25 Lakh", startingPrice: "7,872" },
  33: { productShortName: "Cyber", title: "Cyber Insurance", cover: "50 Lakh", startingPrice: "50,000" },
  34: { productShortName: "D&O", title: "Directors and Officers Insurance", cover: "25 Lakh", startingPrice: "4,000" },
  37: { productShortName: "MLOP", title: "Machinery Loss of Profit Insurance", cover: "50 Lakh", startingPrice: "7,000" },
  38: { productShortName: "Office", title: "Office Package Insurance", cover: "50 Lakh", startingPrice: "7,000" },
  40: { productShortName: "Public", title: "Public Liability Insurance", cover: "25 Lakh", startingPrice: "7,872" },
};

export async function getServerSideProps({ query }) {
  const category = Array.isArray(query.category)
    ? query.category[0]
    : query.category;
  const requestedProduct = Array.isArray(query.product)
    ? query.product[0]
    : query.product;
  const categoryConfig = CATEGORY_CONFIG[category];
  const config = requestedProduct && categoryConfig?.variants?.[requestedProduct]
    ? categoryConfig.variants[requestedProduct]
    : categoryConfig;

  if (!config) {
    return { notFound: true };
  }

  // Match the startup requests made by the full product page. Blog data is
  // intentionally fetched even though this form-only embed does not render it.
  const [blogPosts, productDetails] = await Promise.all([
    fetchBlogPosts(category),
    getProductDetailsWithImmediatePurchase(config.productShortName),
  ]);

  if (!productDetails?.id) {
    return { notFound: true };
  }

  return {
    props: {
      category,
      productDetails,
      blogPostCount: blogPosts.length,
      formConfig: {
        title: config.title,
        cover: config.cover,
        startingPrice: config.startingPrice,
      },
    },
  };
}

export default function ProductBannerFormPage({
  category,
  productDetails,
  blogPostCount,
  formConfig,
}) {
  const router = useRouter();
  const [showL1Question, setShowL1Question] = useState(false);
  const [blogURL, setBlogURL] = useState("");
  const { setCurrentProductId, setCurrentProduct } = useContext(StateContext);
  const { getL1QuestionsByProductIdAPI } = useContext(L1QuestionContext);

  useEffect(() => {
    sessionStorage.removeItem("currentProduct");
    setCurrentProductId(productDetails.id);
    setCurrentProduct(productDetails);
    getL1QuestionsByProductIdAPI(productDetails.id);
  }, [productDetails.id]);

  useEffect(() => {
    const currentURL =
      window.self !== window.top
        ? window.top.location.href
        : document.referrer || window.location.href;
    let resolvedBlogURL = "";

    if (currentURL.indexOf("blog") !== -1) {
      const path = currentURL.split("/blog/");
      const last = path[path.length - 1];
      resolvedBlogURL = last.replace("/", "");
    } else {
      resolvedBlogURL = "Blog URL couldn't be fetched.";
    }

    setBlogURL(resolvedBlogURL);
  }, []);

  useEffect(() => {
    const redirectParentTab = (url) => {
      const nextUrl = new URL(url, window.location.href);
      const isPathChange = nextUrl.pathname !== window.location.pathname;

      if (window.self !== window.top && isPathChange)
        window.top.location.assign(nextUrl.href);
    };

    router.events.on("routeChangeStart", redirectParentTab);

    return () => {
      router.events.off("routeChangeStart", redirectParentTab);
    };
  }, [router.events]);

  return (
    <>
      <Head>
        <title>{formConfig.title} Quote Form</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <section
        className={style.page}
        data-category={category}
        data-blog-post-count={blogPostCount}
      >
        <div className={style.form} id="productFormBlock">
          {showL1Question ? (
            <L1QuestionForm
              setShowL1Question={setShowL1Question}
              showBadge
              showPaperBadge={false}
              enableMixpanelTracking
            />
          ) : (
            <ProductBannerForm
              setShowL1Question={setShowL1Question}
              showBadge
              showPaperBadge={false}
              cover={formConfig.cover}
              startingPrice={formConfig.startingPrice}
              icon={productDetails.image}
              blogURL={blogURL}
              leadSource="BLOG"
            />
          )}
        </div>
      </section>
    </>
  );
}
