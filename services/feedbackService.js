import { RestURL, responseHandler, setHeader } from "./clientService";

export const sendFeedback = async ({ body }) => {
  const url = RestURL + `feedback/update-feedback-answer-form`;
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  })
    .then(responseHandler)
    .then((res) => res.json());
};