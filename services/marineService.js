import { responseHandler, RestURL, setHeader } from "./clientService";

export const getAreaCodeList = async (pincode) => {
  const url =
    RestURL +
    "state-masters/get-area-codes-by-pincode-prefix?pincode=" +
    pincode;
  let headers = await setHeader({});
  return fetch(url, {
    method: "GET",
    headers: headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getPortCountriesAndCities = async (params) => {
  let url = RestURL + "marine/get-port-countries-and-cities";
  
  // Add query parameters
  const queryParams = new URLSearchParams(params);
  if (queryParams.toString()) {
    url += "?" + queryParams.toString();
  }
  
  let headers = await setHeader({});
  return fetch(url, {
    method: "GET",
    headers: headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getMarineCoverageDetails = async (quote_uuid) => {
  const url = RestURL + "client-answer/get-marine-coverage-details?quote_uuid=" + quote_uuid;
  let headers = await setHeader({});
  return fetch(url, {
    method: "GET",
    headers: headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const saveMOPProjectDetailsService = async (body) => {
  const url = RestURL + "client-answer/create-marine-coverage-details";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  })
    .then(responseHandler)
    .then((res) => res.json());
};