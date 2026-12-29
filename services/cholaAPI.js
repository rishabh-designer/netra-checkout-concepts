import { RestURL, responseHandler, setHeader } from "./clientService";

export const getOccupancyCholaAPI = async (body) => {
  const url = RestURL + "chola-api/get-occupancy";
  let headers = await setHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getOccupationCholaAPI = async (body) => {
  const url = RestURL + "chola-api/get-occupation";
  let headers = await setHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getWCOccupation = async (body) => {
  const url = RestURL + "tp-api-integration/wc-occupation?enabled=true";
  let headers = await setHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const calculatePremiumCholaAPI = async (body) => {
  const url = RestURL + "chola-api/calculate-premium";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getPincodeDetailsCholaAPI = async (body) => {
  const url = RestURL + "chola-api/get-pincode-details";
  let headers = await setHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getQuoteCholaAPI = async (body) => {
  const url = RestURL + "chola-api/get-quote";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    body: JSON.stringify(body),
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const placeOrderCholaAPI = async (body) => {
  const url = RestURL + "chola-api/place-order-pg";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    body: JSON.stringify(body),
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};