import { RestURL, responseHandler, setHeader } from "./clientService";

export const getInsurerCovers = async ({
  productId,
  insurerIds,
  quote_uuid,
}) => {
  const params = new URLSearchParams();
  params.append("productId", String(productId));
  params.append("insurerIds", JSON.stringify(insurerIds));
  if (quote_uuid) {
    params.append("quote_uuid", String(quote_uuid));
  }

  const url =
    RestURL +
    `insurer-covers/v2/insurer-cover-group?${params.toString()}`;
  let headers = await setHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getPolicyDashboardCoverage = async ({ productId }) => {
  const params = new URLSearchParams({
    productId: String(productId),
  });
  const url =
    RestURL + `insurer-covers/policy-dashboard-coverage?${params.toString()}`;
  const headers = await setHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};
