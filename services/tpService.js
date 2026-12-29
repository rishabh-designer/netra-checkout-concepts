import {
  responseHandler,
  RestURL,
  setHeader,
  setHeaderForFileUpload,
} from "./clientService";

export const getMagmaClassificationListByAnswerId = async (answerId) => {
  const url =
    RestURL +
    "tp-api-integration/get-magma-classification-list-by-meta-id/" +
    answerId;
  let headers = await setHeader({});
  return fetch(url, {
    method: "GET",
    headers: headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const updateMagmaClassificationAnswer = async (body, quote_uuid) => {
  const quoteQuery = quote_uuid ? `?quote_uuid=${quote_uuid}` : "";
  const url =
    RestURL + "client-answer/update-wc-classification-answers" + quoteQuery;
  let headers = await setHeader({});
  return fetch(url, {
    method: "PUT",
    body: JSON.stringify(body),
    headers: headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getWorkerRiskDetailsAnswer = async (
  quote_uuid,
  { silent } = {},
) => {
  const url =
    RestURL + "client-answer/get-worker-details?quote_uuid=" + quote_uuid;
  let headers = await setHeader({});
  return fetch(url, {
    method: "GET",
    headers: headers,
  })
    .then((res) => responseHandler(res, { silent }))
    .then((res) => res.json());
};
