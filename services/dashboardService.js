import { RestURL, responseHandler, setHeader, setHeaderForFileUpload } from "./clientService";

const privateHeader = (headers = {}) =>
  setHeader(headers, "", { requireAuth: true });

const privateFileUploadHeader = (headers = {}) =>
  setHeaderForFileUpload(headers, { requireAuth: true });

export const loginClient = async (body) => {
  const url = RestURL + "auth/client-dashboard-login";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  }).then(responseHandler);
};

export const otpVerify = async (body) => {
  const url = RestURL + "auth/otp-verify";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  }).then(responseHandler);
};

// Quote List
export const getClientQuotes = async ({ userId, companyId }) => {
  const url =
    RestURL +
    `quotes/get-client-quotes-list?userId=${userId}${
      companyId != "0" ? `&companyId=${companyId}` : ""
    }`;
  let headers = await privateHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

// Policy List
export const getUserPolicy = async ({ userId, companyId }) => {
  const url =
    RestURL +
    "policy?userId=" +
    userId +
    `${companyId != "0" ? `&companyId=${companyId}` : ""}`;
  let headers = await privateHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getPolicyDetails = async ({ policyId }) => {
  const url = RestURL + "policy/" + policyId;
  let headers = await privateHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  }).then(responseHandler);
};

export const getRewardList = async () => {
  const url = RestURL + "rewards";
  const headers = await privateHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getUserRewardList = async () => {
  const url = RestURL + "rewards/user-list";
  const headers = await privateHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getMyRewardRedemptions = async () => {
  const url = RestURL + "rewards/redemptions/me";
  const headers = await privateHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getRewardRedemptions = async ({ userId, rewardId } = {}) => {
  const query = new URLSearchParams();
  if (userId) query.append("userId", String(userId));
  if (rewardId) query.append("rewardId", String(rewardId));
  const queryString = query.toString();
  const url = RestURL + `rewards/redemptions${queryString ? `?${queryString}` : ""}`;
  const headers = await privateHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const redeemRewardById = async (rewardId) => {
  const url = RestURL + `rewards/${rewardId}/redeem`;
  const headers = await privateHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify({}),
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getRewardWithLearnMoreById = async (rewardId) => {
  const url = RestURL + `rewards/${rewardId}/learn-more`;
  const headers = await privateHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getMyNotifications = async ({ unreadOnly } = {}) => {
  const query = new URLSearchParams();
  if (typeof unreadOnly === "boolean") {
    query.append("unreadOnly", unreadOnly ? "true" : "false");
  }
  const queryString = query.toString();
  const url = RestURL + `notifications/me${queryString ? `?${queryString}` : ""}`;
  const headers = await privateHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const markNotificationRead = async (notificationId) => {
  const url = RestURL + `notifications/${notificationId}/read`;
  const headers = await privateHeader({});
  return fetch(url, {
    method: "PATCH",
    headers,
    body: JSON.stringify({}),
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const markAllNotificationsRead = async () => {
  const url = RestURL + "notifications/read-all";
  const headers = await privateHeader({});
  return fetch(url, {
    method: "PATCH",
    headers,
    body: JSON.stringify({}),
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getNotificationUnreadCount = async () => {
  const url = RestURL + "notifications/unread-count";
  const headers = await privateHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const createSupportActionEvent = async (body) => {
  const url = RestURL + "support-action-events";
  const headers = await privateHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    keepalive: true,
    body: JSON.stringify(body),
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getMyTasks = async ({ status } = {}) => {
  const query = new URLSearchParams();
  if (status) {
    query.append("status", String(status));
  }
  const queryString = query.toString();
  const url = RestURL + `tasks/me${queryString ? `?${queryString}` : ""}`;
  const headers = await privateHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const completeTaskById = async (taskId) => {
  const url = RestURL + `tasks/${taskId}/complete`;
  const headers = await privateHeader({});
  return fetch(url, {
    method: "PATCH",
    headers,
    body: JSON.stringify({}),
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const downloadMarineDeclarationTemplate = async ({ policyId }) => {
  const url = RestURL + "policy/download-declaration-template/" + policyId;
  let headers = await privateHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getPolicyLocationManager = async ({ policyId }) => {
  const url = RestURL + `policy-location-manager/policy/${policyId}`;
  let headers = await privateHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const addPolicyLocationManager = async (body) => {
  const url = RestURL + "policy-location-manager";
  let headers = await privateHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const updatePolicyLocationManager = async ({ id, body }) => {
  const url = RestURL + `policy-location-manager/${id}`;
  let headers = await privateHeader({});
  return fetch(url, {
    method: "PUT",
    headers,
    body: JSON.stringify(body),
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const updatePolicyLocationManagerItem = async ({ id, body }) => {
  const url = RestURL + `policy-location-manager/item/${id}`;
  let headers = await privateHeader({});
  return fetch(url, {
    method: "PUT",
    headers,
    body: JSON.stringify(body),
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const addPolicyLocationManagerItem = async ({ id, body }) => {
  const url = RestURL + `policy-location-manager/${id}/item`;
  let headers = await privateHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  })
    .then(responseHandler)
    .then((res) => res.json());
};

// Request List
export const getPolicyRequestByUserId = async ({ userId, companyId }) => {
  const query = new URLSearchParams();
  if (userId) query.append("user_id", String(userId));
  if (companyId && String(companyId) !== "0") {
    query.append("companyId", String(companyId));
  }
  const queryString = query.toString();
  const url =
    RestURL + `policy-request/form-list${queryString ? `?${queryString}` : ""}`;
  let headers = await privateHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json())
    .then((data) =>
      (Array.isArray(data) ? data : []).map((item) => {
        const policy = item?.policy || {};
        const normalizedPolicy = {
          ...policy,
          product_data: {
            ...(policy?.product_data || {}),
            ...(item?.product_data || {}),
            id:
              item?.product_data?.id ??
              policy?.product_data?.id ??
              policy?.product ??
              null,
            name:
              item?.product_data?.name ??
              policy?.product_data?.name ??
              policy?.policyName ??
              "",
            image:
              item?.product_data?.image ??
              policy?.product_data?.image ??
              null,
          },
          insurer_data: {
            ...(policy?.insurer_data || {}),
            name: item?.insurer_name || policy?.insurer_data?.name || "",
          },
          companyDetails: {
            ...(policy?.companyDetails || {}),
            companyName:
              policy?.companyDetails?.companyName ||
              item?.company_name ||
              "",
            companyId:
              policy?.companyDetails?.companyId ??
              policy?.companyDetails?.company_id ??
              policy?.companyId ??
              null,
            company_id:
              policy?.companyDetails?.company_id ??
              policy?.companyDetails?.companyId ??
              policy?.companyId ??
              null,
          },
        };

        return {
          ...item,
          raisedByClient:
            typeof item?.raisedByClient === "boolean"
              ? item.raisedByClient
              : true,
          requestType: item?.requestType || item?.request_type || null,
          policy: normalizedPolicy,
        };
      })
    );
};

// Claim List
export const getPolicyClaimByUserId = async ({ userId, companyId }) => {
  const url = RestURL + "policy-claim/form-list?user_id=" + userId;
  let headers = await privateHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json())
    .then((data) =>
      (Array.isArray(data) ? data : []).map((item) => {
        const policy = item?.policy || {};
        const normalizedPolicy = {
          ...policy,
          product_data: {
            ...(policy?.product_data || {}),
            ...(item?.product_data || {}),
            id:
              item?.product_data?.id ??
              policy?.product_data?.id ??
              policy?.product ??
              null,
            name:
              item?.product_data?.name ??
              policy?.product_data?.name ??
              policy?.policyName ??
              "",
            image:
              item?.product_data?.image ??
              policy?.product_data?.image ??
              null,
          },
          insurer_data: {
            ...(policy?.insurer_data || {}),
            name: item?.insurer_name || policy?.insurer_data?.name || "",
          },
          companyDetails: {
            ...(policy?.companyDetails || {}),
            companyName:
              policy?.companyDetails?.companyName ||
              item?.company_name ||
              "",
            companyId:
              policy?.companyDetails?.companyId ??
              policy?.companyDetails?.company_id ??
              policy?.companyId ??
              null,
            company_id:
              policy?.companyDetails?.company_id ??
              policy?.companyDetails?.companyId ??
              policy?.companyId ??
              null,
          },
        };

        return {
          ...item,
          raisedByClient:
            typeof item?.raisedByClient === "boolean"
              ? item.raisedByClient
              : true,
          policy: normalizedPolicy,
        };
      })
    );
};

// /proposal-form/get-by-insurer-and-product
export const getProposalQuestionAPI = async ({ productId, insurerId }) => {
  const url =
    RestURL +
    `proposal-form/get-by-insurer-and-product?productId=${productId}&insurerId=${insurerId}`;
  let headers = await privateHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  }).then(responseHandler);
};

export const getProposalFormAnswerAPI = async ({
  userId,
  companyName,
  proposalFormId,
  policyId,
  company_id,
}) => {
  // /proposal-form-answer/get-form
  const url =
    RestURL +
    `proposal-form-answer/get-form?userId=${userId}&companyName=${companyName}&proposalFormId=${proposalFormId}&policyId=${policyId}&company_id=${company_id}`;
  let headers = await privateHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getProposalFormPrefillSourceAnswerAPI = async ({
  proposalFormId,
  userId,
  companyId,
}) => {
  const query = new URLSearchParams();
  query.append("proposalFormId", String(proposalFormId));
  if (userId) query.append("userId", String(userId));
  if (companyId) query.append("companyId", String(companyId));

  const url = RestURL + `proposal-form-question/prefill-source-answer?${query.toString()}`;
  const headers = await privateHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getProposalFormCollaboratorsAPI = async ({ policyId }) => {
  const url = RestURL + `proposal-form/collaborators?policyId=${policyId}`;
  const headers = await privateHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const saveProposalFormCollaboratorsAPI = async (body) => {
  const url = RestURL + "proposal-form/collaborators";
  const headers = await privateHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const saveProposalFormCollaboratorActivityAPI = async (body) => {
  const url = RestURL + "proposal-form/collaborators/activity";
  const headers = await privateHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  })
    .then(responseHandler)
    .then((res) => res.json());
};

// /proposal-form-answer/update-form
export const updateProposalFormAnswerAPI = async (body) => {
  const url = RestURL + `proposal-form-answer/update-form`;
  let headers = await privateHeader({});
  return fetch(url, {
    method: "POST",
    body: JSON.stringify(body),
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

//get request type
export const getPolicyRequestType = async ({ productId }) => {
  const url =
    RestURL + "request-type/get-request-type-list?productId=" + productId;
  let headers = await privateHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

//add request
export const addPolicyRequest = async (body) => {
  const url = RestURL + "policy-request";
  let headers = await privateHeader({});
  return fetch(url, {
    method: "POST",
    body: JSON.stringify(body),
    headers: headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getPolicyRequestQuestionList = async ({
  productId,
  requestTypeId,
  includeReinfoOnly,
}) => {
  const url =
    RestURL +
    `policy-request/question-list?productId=${productId}${
      requestTypeId ? `&requestTypeId=${requestTypeId}` : ""
    }${
      includeReinfoOnly ? "&includeReinfoOnly=true" : ""
    }`;
  const headers = await privateHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const createPolicyRequestForm = async (body) => {
  const url = RestURL + "policy-request/form";
  const headers = await privateHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getPolicyRequestFormByUuid = async ({ formUuid }) => {
  const url = RestURL + `policy-request/form/${formUuid}`;
  const headers = await privateHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const savePolicyRequestAnswers = async (body) => {
  const url = RestURL + "policy-request/answer";
  const headers = await privateHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getPolicyRequestFieldQueriesByRequestId = async ({
  requestFormUuid,
  status,
}) => {
  const url =
    RestURL +
    `policy-request/field-query-by-request?request_form_uuid=${requestFormUuid}${
      status ? `&status=${status}` : ""
    }`;
  const headers = await privateHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const uploadPolicyRequestFile = async (body) => {
  const url = RestURL + "users/policy-request-v2/image-upload";
  const headers = await privateFileUploadHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const submitPolicyRequestForm = async ({
  formUuid,
  action = "Submit",
}) => {
  const url = RestURL + `policy-request/form/${formUuid}`;
  const headers = await privateHeader({});
  return fetch(url, {
    method: "PUT",
    headers,
    body: JSON.stringify({ action }),
  })
    .then(responseHandler)
    .then((res) => res.json());
};

//add claim
export const addPolicyClaim = async (body) => {
  const url = RestURL + "policy-claim";
  let headers = await privateHeader({});
  return fetch(url, {
    method: "POST",
    body: JSON.stringify(body),
    headers: headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getPolicyClaimQuestionList = async ({ productId }) => {
  const url = RestURL + `policy-claim/question-list?productId=${productId}`;
  const headers = await privateHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const createPolicyClaimForm = async (body) => {
  const url = RestURL + "policy-claim/form";
  const headers = await privateHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const savePolicyClaimAnswers = async (body) => {
  const url = RestURL + "policy-claim/answer";
  const headers = await privateHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getPolicyClaimAnswersByClaimId = async ({ claimFormUuid }) => {
  const url = RestURL + `policy-claim/answer-by-claim-id?claim_form_uuid=${claimFormUuid}`;
  const headers = await privateHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const getPolicyClaimFieldQueriesByClaimId = async ({
  claimFormUuid,
  status,
}) => {
  const url =
    RestURL +
    `policy-claim/field-query-by-claim?claim_form_uuid=${claimFormUuid}${
      status ? `&status=${status}` : ""
    }`;
  const headers = await privateHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const uploadPolicyClaimFile = async (body) => {
  const url = RestURL + "users/l1-question/image-upload";
  const headers = await privateFileUploadHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const submitPolicyClaimForm = async ({
  claimFormUuid,
  action = "Submit",
}) => {
  const url = RestURL + `policy-claim/form/${claimFormUuid}`;
  const headers = await privateHeader({});
  return fetch(url, {
    method: "PUT",
    headers,
    body: JSON.stringify({ action }),
  })
    .then(responseHandler)
    .then((res) => res.json());
};

// Shop coverge
export const ShopCoverageBuyMore = async (body) => {
  const url = RestURL + "users/dashboard-shop-coverage";
  let headers = await privateHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  }).then(responseHandler);
};

// proposal-form/initiate-proposal-form
export const intiateProposalForm = async (body) => {
  const url = RestURL + "proposal-form/initiate-proposal-form";
  let headers = await privateHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  }).then(responseHandler);
};

// policy-proposal-form-details/:policyId
export const updateProposalFormDetails = async (body) => {
  const url = RestURL + `policy-proposal-form-details/${body.policyId}`;
  let headers = await privateHeader({});
  return fetch(url, {
    method: "PUT",
    headers,
    body: JSON.stringify(body),
  }).then(responseHandler);
};

export const downloadFile = async (imageUrl) => {
  if (/x-amz/i.test(imageUrl)) {
    return Promise.resolve({ imageUrl });
  }

  const url = RestURL + "email/presignedUrl";
  let headers = await privateHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify({ imageUrl: imageUrl }),
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const readDocumentFile = async (fileUrl) => {
  const query = new URLSearchParams();
  query.append("url", String(fileUrl || ""));

  const url = `${RestURL}users/read-document?${query.toString()}`;
  const headers = await privateHeader({});

  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const uploadOtherBrokerPolicy = async ({ file, companyId }) => {
  const url = RestURL + "policy-other-brokers";
  const formData = new FormData();
  formData.append("file", file);
  formData.append("companyId", companyId);

  let headers = await privateFileUploadHeader({});

  return fetch(url, {
    method: "POST",
    headers,
    body: formData,
  }).then(responseHandler)
    .then((res) => res.json());

};

export const updateOtherBrokerPolicy = async ({ id, payload }) => {
  const url = RestURL + `policy-other-brokers/${id}`;
  let headers = await privateHeader({});
  return fetch(url, {
    method: "PUT",
    headers,
    body: JSON.stringify(payload),
  }).then(responseHandler)
    .then((res) => res.json());

};

export const getOtherBrokerPolicies = async ({ companyId }) => {
  const url = RestURL + `policy-other-brokers${companyId && companyId != "0" ? `?companyId=${companyId}` : ""}`;
  let headers = await privateHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

const COMPLIANCE_DOCUMENT_NAME_BY_KEYWORD = [
  { keywords: ["pan"], label: "PAN" },
  { keywords: ["gst"], label: "GST" },
  { keywords: ["aadhar"], label: "Aadhaar" },
  { keywords: ["aadhaar"], label: "Aadhaar" },
  { keywords: ["company", "details"], label: "Company Details" },
];

const normalizeComplianceDocumentName = (value) => {
  const normalized = String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, " ");

  if (!normalized) return null;

  const directMap = {
    pan: "PAN",
    gst: "GST",
    aadhar: "Aadhaar",
    aadhaar: "Aadhaar",
    "company details": "Company Details",
  };
  if (directMap[normalized]) return directMap[normalized];

  const match = COMPLIANCE_DOCUMENT_NAME_BY_KEYWORD.find((item) =>
    item.keywords.every((keyword) => normalized.includes(keyword)),
  );
  return match ? match.label : null;
};

const pickFirstNonEmpty = (obj, keys) => {
  for (const key of keys) {
    const value = obj?.[key];
    if (value !== undefined && value !== null && value !== "") {
      return value;
    }
  }
  return "";
};

export const getComplianceDocumentsByCompanies = async ({ companies = [] } = {}) => {
  const headers = await privateHeader({});
  const list = Array.isArray(companies) ? companies : [];
  const allRows = [];

  await Promise.all(
    list.map(async (company) => {
      const companyId = company?.id ?? company?.company_id ?? company?.companyId;
      const companyUuid = company?.company_uuid ?? company?.companyUuid;
      const companyName = company?.companyName || "-";

      if (!companyId) return;

      let userCompanyDocs = [];
      try {
        const docsUrl =
          RestURL +
          `user-company/documents/by-user-company?companyId=${encodeURIComponent(
            companyId,
          )}`;
        const docsRes = await fetch(docsUrl, { method: "GET", headers }).then(
          responseHandler,
        );
        const docsJson = await docsRes.json();
        userCompanyDocs = Array.isArray(docsJson)
          ? docsJson
          : docsJson?.data || docsJson?.documents || [];
      } catch (error) {
        userCompanyDocs = [];
      }

      userCompanyDocs.forEach((doc) => {
        const rawName = pickFirstNonEmpty(doc, [
          "document_name",
          "documentName",
          "name",
          "document_type",
          "documentType",
          "type",
          "title",
        ]);
        const documentName = normalizeComplianceDocumentName(rawName);
        if (!documentName) return;

        const documentUrl = pickFirstNonEmpty(doc, [
          "file_url",
          "fileUrl",
          "document_url",
          "documentUrl",
          "url",
          "imageUrl",
          "image_url",
          "file",
        ]);
        if (!documentUrl) return;

        allRows.push({
          id: `${companyId}-${documentName}-${documentUrl}`,
          companyId,
          companyName,
          documentName,
          documentUrl,
        });
      });

      if (!companyUuid) return;

      try {
        const companyDetailsUrl = RestURL + `company/company-details/${companyUuid}`;
        const detailsRes = await fetch(companyDetailsUrl, {
          method: "GET",
          headers,
        }).then(responseHandler);
        const details = await detailsRes.json();

        const documentsFromCompanyDetails = [
          { documentName: "PAN", documentUrl: details?.pan_card },
          { documentName: "GST", documentUrl: details?.gst_file },
          {
            documentName: "Aadhaar",
            documentUrl:
              details?.aadhar_card ||
              details?.aadhaar_card ||
              details?.aadhar_file ||
              details?.aadhaar_file,
          },
          {
            documentName: "Company Details",
            documentUrl:
              details?.company_details_file ||
              details?.company_document ||
              details?.company_profile_document,
          },
        ];

        documentsFromCompanyDetails.forEach((item) => {
          if (!item.documentUrl) return;
          allRows.push({
            id: `${companyId}-${item.documentName}-${item.documentUrl}`,
            companyId,
            companyName,
            documentName: item.documentName,
            documentUrl: item.documentUrl,
          });
        });
      } catch (error) {
        // Keep partial results from user-company documents if company-details fails.
      }
    }),
  );

  const deduped = Array.from(
    new Map(allRows.map((item) => [item.id, item])).values(),
  );

  const documentOrder = {
    "Company Details": 1,
    PAN: 2,
    GST: 3,
    Aadhaar: 4,
  };

  return deduped.sort((a, b) => {
    if (a.companyName !== b.companyName) {
      return String(a.companyName).localeCompare(String(b.companyName));
    }
    return (documentOrder[a.documentName] || 99) - (documentOrder[b.documentName] || 99);
  });
};

export const getPolicyWordings = async ({ productId, insurerId }) => {
  const url =
    RestURL +
    `policy-wordings/single-policy?productId=${productId}&insurerId=${insurerId}`;
  let headers = await privateHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

// admin access POC
export const createUserPOC = async (body) => {
  const url = RestURL + "user-company/create-user-poc";
  let headers = await privateHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  }).then(responseHandler);
};

export const addMoreCompanyToPOC = async (body) => {
  const url = RestURL + "user-company/add-company-to-poc";
  let headers = await privateHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  }).then(responseHandler);
};

export const updateCompanyToPOC = async ({ poc_id, company_id, ...body }) => {
  const url =
    RestURL +
    `user-company/update-company-poc?poc_id=${poc_id}&company_id=${company_id}`;
  let headers = await privateHeader({});
  return fetch(url, {
    method: "PUT",
    headers,
    body: JSON.stringify(body),
  }).then(responseHandler);
};

export const getUserPOCList = async (id, company_id) => {
  const query = new URLSearchParams({
    owner_user_id: String(id),
  });
  const hasCompanyFilter =
    company_id !== undefined &&
    company_id !== null &&
    String(company_id).trim() !== "" &&
    String(company_id) !== "0";
  if (hasCompanyFilter) {
    query.append("company_id", String(company_id));
  }
  const url = RestURL + `user-company/pocs-by-owner?${query.toString()}`;
  let headers = await privateHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then((res) => res.json())
    .then(responseHandler);
};

export const gePOCDetails = async (uuid) => {
  const url = RestURL + `user-company/companies-by-poc?pocUserUuid=${uuid}`;
  let headers = await privateHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then((res) => res.json())
    .then(responseHandler);
};

export const removeUserPOC = async ({ id, ...body }) => {
  const url = RestURL + "user-company/update-user-admin-poc/" + id;
  let headers = await privateHeader({});
  return fetch(url, {
    method: "PUT",
    headers,
    body: JSON.stringify(body),
  }).then(responseHandler);
};

export const deactivateCompaniesByPOC = async ({ pocUserUuid, ...body }) => {
  const url =
    RestURL + `user-company/deactivate-companies-by-poc?pocUserUuid=${pocUserUuid}`;
  let headers = await privateHeader({});
  return fetch(url, {
    method: "PUT",
    headers,
    body: JSON.stringify(body),
  }).then(responseHandler);
};

// /roles
export const getUserPOCRolesList = async () => {
  const url = RestURL + "roles";
  let headers = await privateHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then((res) => res.json())
    .then(responseHandler);
};

// resources
export const getAllPermissionList = async () => {
  const url = RestURL + "resources";
  let headers = await privateHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then((res) => res.json())
    .then(responseHandler);
};

// role-actions
export const saveRoleAction = async (body) => {
  const url = RestURL + "role-actions";
  let headers = await privateHeader({});
  return fetch(url, {
    method: "PUT",
    headers,
    body: JSON.stringify(body),
  })
    .then((res) => res.json())
    .then(responseHandler);
};

// get -  role-actions
export const getRoleAction = async ({ role_id, company_id }) => {
  const url =
    RestURL + `role-actions?role_id=${role_id}&company_id=${company_id}`;
  let headers = await privateHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then((res) => res.json())
    .then(responseHandler);
};
