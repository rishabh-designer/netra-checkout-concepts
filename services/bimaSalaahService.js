import { RestURL, responseHandler, setHeader } from "./clientService";

export const getRecommandationResult = async (body) => {
  const url = RestURL + "recommendations";
  let headers = await setHeader({});
  
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  })
    .then(responseHandler)
    .then((res) => res.json());
};