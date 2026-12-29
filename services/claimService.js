import { responseHandler, RestURL, setHeader } from "./clientService";

export const fileClaimAPI = async (body) => {
  const url = RestURL + "policy/file-a-claim";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  }).then(responseHandler);
};

export const verifyClaimAPI = async (body) => {
  const url = RestURL + "policy/file-a-claim/mobile-otp-verify";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  }).then(responseHandler);
};