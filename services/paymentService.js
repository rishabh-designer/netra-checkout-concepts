import {
  responseHandler,
  RestURL,
  setHeader,
  setHeaderForFileUpload,
} from "./clientService";
import { normalizeFutureGeneraliPaymentRequest } from "@/utils/futureGeneraliPayment";

export const updateUserDetails = async (body) => {
  const url = RestURL + "company/update-user-details";
  let headers = await setHeader({});
  return fetch(url, {
    method: "PUT",
    body: JSON.stringify(body),
    headers: headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const updateAlternateContactPersonDetails = async (body) => {
  const url = RestURL + "quotes/update-quote-by-uuid";
  let headers = await setHeader({});
  return fetch(url, {
    method: "PUT",
    body: JSON.stringify(body),
    headers: headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const initiateFuturePayment = async (body) => {
  const url = RestURL + "quotes/initiate-future-pg";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    body: JSON.stringify(normalizeFutureGeneraliPaymentRequest(body)),
    headers: headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const initiateInsurerPayment = async (body) => {
  const url = RestURL + "quotes/initiate-insurer-quote";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    body: JSON.stringify(body),
    headers: headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const verifyHdfcCersaiKycOtp = async (body) => {
  const url = RestURL + "quotes/hdfc-cersai-kyc-otp-verify";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    body: JSON.stringify(body),
    headers: headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const updateFuturePayment = async (body) => {
  const url = RestURL + "quotes/update-future-pg-payment-details";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    body: JSON.stringify(body),
    headers: headers,
  }).then(responseHandler);
};

export const updateInsurerPayment = async (body) => {
  const url = RestURL + "quotes/update-insurer-pg-payment-details";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    body: JSON.stringify(body),
    headers: headers,
  }).then(responseHandler);
};

export const initiateCholaPayment = async (body) => {
  const url = RestURL + "payment/initiate-chola-payment";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    body: JSON.stringify(body),
    headers: headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const initiateMagmaPayment = async (body) => {
  const url = RestURL + "payment/initiate-magma-payment-url-generation";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    body: JSON.stringify(body),
    headers: headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const initiateHdfcPayment = async (body) => {
  const url = RestURL + "payment/initiate-hdfc-payment-url-generation";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    body: JSON.stringify(body),
    headers: headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const initiateIciciPayment = async (body) => {
  const url = RestURL + "payment/initiate-icici-payment-url-generation";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    body: JSON.stringify(body),
    headers: headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const saveCompanyDetails = async (body) => {
  const url = RestURL + "company/company-details";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    body: JSON.stringify(body),
    headers: headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const updateCompanyDetails = async (body, quote_uuid) => {
  const url = RestURL + "company/company-details";
  const payload = quote_uuid ? { ...body, quote_uuid } : body;
  let headers = await setHeader({});
  return fetch(url, {
    method: "PUT",
    body: JSON.stringify(payload),
    headers: headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getCompanyDetailsByUUID = async (id) => {
  const url = RestURL + "company/company-details/" + id;
  let headers = await setHeader({});
  return fetch(url, {
    method: "GET",
    headers: headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const fileUploadCompanyDocuments = async (formData) => {
  const url = RestURL + "users/company-details/image-upload";
  let headers = await setHeaderForFileUpload({});
  return fetch(url, {
    method: "POST",
    body: formData,
    headers: headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const fileUploadCompanyDocumentsAndOCR = async (formData) => {
  const url = RestURL + "users/company-details/image-upload-and-ocr";
  let headers = await setHeaderForFileUpload({});
  return fetch(url, {
    method: "POST",
    body: formData,
    headers: headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getDocumentNumberOCR = async (body) => {
  const url = RestURL + "qcr/get-document-number-ocr";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    body: JSON.stringify(body),
    headers: headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};
