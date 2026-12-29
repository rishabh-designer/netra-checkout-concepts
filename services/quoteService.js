import {
  responseHandler,
  RestURL,
  setHeader,
} from "./clientService";

export const createLeadSquareRequirement = async (body) => {
  const url = RestURL + "quotes/create-lead-square-requirement";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    body: JSON.stringify(body),
    headers: headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const sendPricingQuoteEmail = async (body) => {
  const url = RestURL + "quotes/send-pricing-quote-email";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    body: JSON.stringify(body),
    headers: headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const emailQuoteComparison = async (body) => {
  const url = RestURL + "email/quote-comparison";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    body: JSON.stringify(body),
    headers: headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const createQuoteLeadSquareRequirement = async (body) => {
  const url = RestURL + "quotes/create-quote-lead-square-requirement";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    body: JSON.stringify(body),
    headers: headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};