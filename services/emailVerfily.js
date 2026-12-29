import { RestURL, responseHandler, setHeader } from "./clientService";

export const sendOTPToMail = async ({ id, body }) => {
  const url = RestURL + "users/update-and-verify-email/" + id;
  let headers = await setHeader({});
  return fetch(url, {
    method: "PUT",
    body: JSON.stringify(body),
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

// unauth api
export const sendOTPToVerifyMail = async ({ id, body }) => {
  const url = RestURL + "users/update-and-verify-email-link/" + id;
  let headers = await setHeader({});
  return fetch(url, {
    method: "PUT",
    body: JSON.stringify(body),
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

// unauth api
export const verifyOTPWithMail = async ({ id, body }) => {
  const url = RestURL + "auth/email-link-otp-verify/" + id;
  let headers = await setHeader({});
  return fetch(url, {
    method: "PUT",
    body: JSON.stringify(body),
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const verifyMailOTP = async ({ id, body }) => {
  const url = RestURL + "auth/email-otp-verify/" + id;
  let headers = await setHeader({});
  return fetch(url, {
    method: "PUT",
    body: JSON.stringify(body),
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const subscribeNewLatter = async ({ email }) => {
  const url = RestURL + "news-letter";
  let headers = await setHeader({});
  const response = await fetch(url, {
    method: "POST",
    body: JSON.stringify({ email }),
    headers,
  });
  // .then(responseHandler)
  // .then((res) => res.json());
  return response;
};

export const sendCaseStudy = async ({ email, case_study_details_id }) => {
  const url = RestURL + "case-study";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    body: JSON.stringify({ email, case_study_details_id }),
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getCaseStudyList = async () => {
  const url = RestURL + "case-study/files?enabled=true";
  let headers = await setHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => (res ? res.json() : []));
};