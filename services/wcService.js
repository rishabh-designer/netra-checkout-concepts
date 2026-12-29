import { responseHandler, RestURL, setHeader } from "./clientService";

export const getStateList = async (answerId) => {
  const url = RestURL + "state-masters/get-state-master-data";
  let headers = await setHeader({});
  return fetch(url, {
    method: "GET",
    headers: headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getCityList = async (stateCode) => {
  const url =
    RestURL +
    "state-masters/get-city-district-master-data?stateCode=" +
    stateCode;
  let headers = await setHeader({});
  return fetch(url, {
    method: "GET",
    headers: headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getPincodeList = async (cityCode) => {
  const url =
    RestURL + "state-masters/get-pincode-master-data?cityCode=" + cityCode;
  let headers = await setHeader({});
  return fetch(url, {
    method: "GET",
    headers: headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getWCUpdatePremium = async (quote_item_uuid) => {
  const url =
    RestURL +
    "quotes/get-wc-premium-for-worker-details-update?quote_item_uuid=" +
    quote_item_uuid;
  let headers = await setHeader({});
  return fetch(url, {
    method: "GET",
    headers: headers,
  }).then(responseHandler);
};
