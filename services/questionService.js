import { RestURL, responseHandler, setHeader } from "./clientService";

const L1QuestionsCache = {};

export const getL1QuestionsByProductId = async (id) => {
  if (L1QuestionsCache[id]) {
    return L1QuestionsCache[id];
  }
  const url = RestURL + "question-l1/get-question-list?productId=" + id;
  let headers = await setHeader({});
  const data = fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());

  L1QuestionsCache[id] = data;
  return data;
};

export const getL2QuestionsByProductId = async ({ productId, insurerId }) => {
  const url =
    RestURL +
    `question-l2/get-question-list?productId=${productId}&insurerId=${insurerId}`;
  let headers = await setHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

// /limit-of-liability?productId=
export const getLimitOfLiabilityByProductId = async ({ productId }) => {
  const url = RestURL + `limit-of-liability?productId=${productId}`;
  let headers = await setHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getL1AnswerByProductId = async ({
  userId,
  productId,
  company_id,
}) => {
  const url =
    RestURL +
    `client-answer/get-client-answer-form-l1?userId=${userId}&productId=${productId}&company_id=${company_id}`;
  let headers = await setHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getL2AnswerByProductId = async ({
  userId,
  productId,
  company_id,
  quote_item_uuid,
}) => {
  const url =
    RestURL +
    `client-answer/get-client-answer-form-l2?userId=${userId}&productId=${productId}&company_id=${company_id}&quote_item_uuid=${quote_item_uuid}`;
  let headers = await setHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

//update
export const updateL1Answer = async (body) => {
  const url = RestURL + "client-answer/update-client-answer-form-l1";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const updateL2Answer = async (body) => {
  const url = RestURL + "client-answer/update-client-answer-form-l2";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const updateClientFromDetails = async (body, id) => {
  const url = RestURL + "fire-and-machine-loss";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getClientFromDetails = async ({
  userId,
  productId,
  companyName,
}) => {
  const url =
    RestURL +
    `fire-and-machine-loss?userId=${userId}&product=${productId}&companyName=${companyName}`;
  let headers = await setHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getFireDistrictByName = async (searchTerm) => {
  const url =
    RestURL +
    "pincode-zones/get-by-district-prefix?districtNamePrefix=" +
    searchTerm;
  let headers = await setHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getFireDistrict = async () => {
  const url = RestURL + "pincode-zones/get-districts-list";
  let headers = await setHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getFirePincodeByDistrictName = async (searchTerm) => {
  const url =
    RestURL + "pincode-zones/get-by-district-name?districtName=" + searchTerm;
  let headers = await setHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

const MarinePinCodeCache = {};

export const getMarinePinCodeList = async (pincode) => {
  if (MarinePinCodeCache[pincode]) {
    return MarinePinCodeCache[pincode];
  }
  const url =
    RestURL + "state-masters/get-area-codes-by-pincode-prefix?pincode=" + pincode;
  let headers = await setHeader({});
  const data = fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());

  MarinePinCodeCache[pincode] = data;
  return data;
};

  