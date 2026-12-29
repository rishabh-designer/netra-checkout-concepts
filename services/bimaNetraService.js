import { RestURL, setHeader, responseHandler } from "./clientService";

export const getBimaNetraProduct = async () => {
  const url = RestURL + "bima-netra/product";
  let headers = await setHeader({});
  return fetch(url, { method: "GET", headers }).then(responseHandler);
};

export const getBimaNetraIndustries = async () => {
  const url = RestURL + "bima-netra/industries";
  let headers = await setHeader({});
  return fetch(url, { method: "GET", headers }).then(responseHandler);
};

export const sendBimaNetraOtp = async (mobile) => {
  const url = RestURL + "bima-netra/send-otp";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify({ mobile }),
  }).then(responseHandler);
};

export const verifyBimaNetraOtp = async (mobile, otp, otp_uuid) => {
  const url = RestURL + "bima-netra/verify-otp";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify({ mobile, otp, otp_uuid }),
  }).then(responseHandler);
};

export const navigateBimaNetra = async (userId, companyId) => {
  const url = RestURL + "bima-netra/navigate";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify({ userId, companyId }),
  }).then(responseHandler);
};

export const getBimaNetraReports = async () => {
  const url = RestURL + "bima-netra/reports";
  const headers = await setHeader({}, "", { requireAuth: true });
  return fetch(url, { method: "GET", headers })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getBimaNetraReportHtml = async (reportId) => {
  const url = RestURL + `bima-netra/reports/${reportId}/html`;
  const headers = await setHeader({}, "", { requireAuth: true });
  return fetch(url, { method: "GET", headers })
    .then(responseHandler)
    .then((res) => res.json());
};
