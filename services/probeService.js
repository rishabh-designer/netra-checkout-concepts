import { RestURL, responseHandler, setHeader } from "./clientService";

export const getCompanyListFromProbe = async (searchTerm) => {
  const url =
    RestURL + "company/get-probe-companies-list/?searchTerm=" + searchTerm;
  let headers = await setHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};