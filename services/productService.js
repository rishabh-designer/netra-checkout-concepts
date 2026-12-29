import {
  RestURL,
  openAPIHeader,
  responseHandler,
  setHeader,
  setHeaderForFileUpload,
} from "./clientService";
import { PRODUCT_ROUTE_BY_SHORT_NAME } from "@/config/productRoutes";

const getProductPagePath = (shortName) => {
  if (shortName === "E&O") return "/errors-and-omissions-insurance/";

  const routeEntry = Object.entries(PRODUCT_ROUTE_BY_SHORT_NAME).find(
    ([configuredShortName]) =>
      configuredShortName.toLowerCase() === shortName?.toLowerCase()
  );
  return routeEntry?.[1] || null;
};

export const getProducts = async (id) => {
  const url = RestURL + "product-group";
  let headers = await setHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getQuotes = async ({
  userId,
  productId,
  customLol,
  company_id,
  accessToken,
}) => {
  const url =
    RestURL +
    `quotes/?userId=${userId}&productId=${productId}&company_id=${company_id}` +
    (customLol ? `&customLol=${customLol}` : "");
  let headers = await setHeader({}, accessToken);
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getQuotesByUUID = async ({ quote_uuid, accessToken }) => {
  const url = RestURL + `quotes/get-quotes-by-uuid?quote_uuid=${quote_uuid}`;
  let headers = await setHeader({}, accessToken);
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getQuoteBaseDetailsByUUID = async ({
  quote_uuid,
  accessToken,
  silent,
}) => {
  const url =
    RestURL + `quotes/get-base-details-by-quote-uuid?quote_uuid=${quote_uuid}`;
  let headers = await setHeader({}, accessToken);
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then((res) => responseHandler(res, { silent }))
    .then((res) => res.json());
};

export const uploadL1QuestionFileUpload = async (body) => {
  const url = RestURL + `users/l1-question/image-upload`;
  let headers = await setHeaderForFileUpload({});
  return fetch(url, {
    method: "POST",
    headers,
    body,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const UpdateQuotes = async ({
  quote_uuid,
  quote_item_uuid,
  insurerId,
}) => {
  const url = RestURL + `quotes/?quote_uuid=${quote_uuid}`;
  let headers = await setHeader({});
  return fetch(url, {
    method: "PUT",
    headers,
    body: JSON.stringify({
      actionMade: true,
      quote_item_uuid: quote_item_uuid,
      insurer_id: insurerId,
    }),
  })
    .then(responseHandler)
    .then((res) => res.json());
};

const PolicyWordingsCache = {};

export const getPolicyWordings = async ({ productId, insurerId }) => {
  const cacheKey = `${productId}-${insurerId}`;
  if (PolicyWordingsCache[cacheKey]) {
    return PolicyWordingsCache[cacheKey];
  }
  const url =
    RestURL +
    `policy-wordings/single-policy?insurerId=${insurerId}&productId=${productId}`;
  let headers = await setHeader({});
  const data = fetch(url, {
    method: "GET",
    headers,
  }).then(responseHandler);
  PolicyWordingsCache[cacheKey] = data;
  return data;
};

export const getProductsByShortName = async (shortName) => {
  const url = RestURL + `products/by-short-name/${shortName}`;
  return fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...openAPIHeader(),
    },
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getProductList = async () => {
  const url = RestURL + "products";
  return fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...openAPIHeader(),
    },
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getLeadCategoryBySlug = async ({
  categorySlug,
  parentShortName,
}) => {
  const params = new URLSearchParams();
  if (parentShortName) params.set("parentShortName", parentShortName);
  const query = params.toString();
  const url =
    RestURL +
    `products/lead-categories/${encodeURIComponent(categorySlug)}` +
    (query ? `?${query}` : "");

  return fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...openAPIHeader(),
    },
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getLeadCategoryById = async (categoryId) => {
  const url =
    RestURL + `products/lead-categories/id/${encodeURIComponent(categoryId)}`;

  return fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...openAPIHeader(),
    },
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getLeadCategoriesByParent = async (parentShortName) => {
  const url =
    RestURL +
    `products/lead-categories/parent/${encodeURIComponent(parentShortName)}`;

  return fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...openAPIHeader(),
    },
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getProductImmediatePurchaseStatus = async (productId) => {
  const url = RestURL + `product/immediate-purchase/${productId}`;
  return fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...openAPIHeader(),
    },
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getProductDetailsWithImmediatePurchase = async (shortName) => {
  const productDetails = await getProductsByShortName(shortName);
  const product = productDetails?.[0];

  if (!product?.id) return product;

  const [immediatePurchase, leadCategories, productList] = await Promise.all([
    getProductImmediatePurchaseStatus(product.id),
    getLeadCategoriesByParent(product.shortName).catch(() => []),
    getProductList().catch(() => []),
  ]);
  const currentProduct = productList.find((item) => item.id === product.id);
  const productGroupId = currentProduct?.productGroup?.id;
  const relatedProductUrls =
    productGroupId && currentProduct.usageType === "MAIN"
      ? [
          ...new Set(
            productList
              .filter(
                (item) =>
                  item.id !== product.id &&
                  item.enabled &&
                  item.usageType === "MAIN" &&
                  item.productGroup?.id === productGroupId
              )
              .map((item) => getProductPagePath(item.shortName))
              .filter(Boolean)
              .map((path) => `https://www.bimakavach.com${path}`)
          ),
        ]
    : [];

  return {
    ...product,
    immediate_purchase: Boolean(immediatePurchase),
    leadCategories,
    relatedProductUrls,
  };
};

export const getAllProductsByPolicyChannel = async () => {
  const url = RestURL + "insurer-policy-channels/all-products";
  let headers = await setHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getProductDocumentByName = async ({
  productId,
  documentName,
}) => {
  const url =
    RestURL +
    `product-documents/by-name?productId=${productId}&document_name=${documentName}`;
  let headers = await setHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};
