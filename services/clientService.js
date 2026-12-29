import { getSessionStorage, SessionItem } from "@/utils";
import { toast } from "react-toastify";
import { trackApiFailed } from "@/utils/analytics/mixpanel";
const crypto = require("crypto");

export const RestURL = process.env.NEXT_PUBLIC_REST_URL;

export function openAPIHeader() {
  const API_SECRET = "bimakavach-open-api";
  const timestamp = Date.now();
  const payload = `timestamp=${timestamp}`;
  const signature = crypto
    .createHmac("sha256", API_SECRET)
    .update(payload)
    .digest("hex");

  return {
    "X-Timestamp": timestamp,
    "X-Signature": signature,
  };
}

export function readToken() {
  const sessionToken = sessionStorage.getItem("token");
  if (sessionToken) return sessionToken;

  const nameEQ = "tkn=";
  const ca = document.cookie.split(";");
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) == " ") c = c.substring(1, c.length);
    if (c.indexOf(nameEQ) == 0) {
      const raw = c.substring(nameEQ.length, c.length);
      if (!raw) continue;
      try {
        const token = decodeURIComponent(raw);
        if (token) return token;
      } catch {
        if (raw) return raw;
      }
    }
  }
  return null;
}

// Function to read refresh token
export function readRefreshToken() {
  return sessionStorage.getItem("refresh_token");
}

// Function to store tokens
export function storeTokens(accessToken, refreshToken) {
  if (!accessToken) return;

  const secure =
    typeof window !== "undefined" && window.location?.protocol === "https:"
      ? "; Secure"
      : "";
  document.cookie =
    "tkn=" +
    encodeURIComponent(accessToken) +
    "; path=/; SameSite=Lax" +
    secure;
  sessionStorage.setItem("token", accessToken);
  if (refreshToken) {
    sessionStorage.setItem("refresh_token", refreshToken);
  }
}

export function getAuthTokensFromPayload(payload) {
  return {
    accessToken: payload?.access_token || payload?.token?.access_token || "",
    refreshToken: payload?.refresh_token || payload?.token?.refresh_token || "",
  };
}

export const waitForReadableToken = async (token, attempts = 5) => {
  if (!token) return "";

  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const readableToken = readToken();
    if (readableToken === token) return readableToken;
    await new Promise((resolve) => setTimeout(resolve, 50));
  }

  return readToken();
};

// Function to clear tokens
export function clearTokens() {
  document.cookie = "tkn=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
  document.cookie = "tkn=; expires=Thu, 01 Jan 1970 00:00:00 UTC;";
  sessionStorage.removeItem("token");
  sessionStorage.removeItem("refresh_token");
}

// Function to check if JWT token is expired
export function isTokenExpired(token) {
  try {
    if (!token) return true;

    const payload = JSON.parse(atob(token.split(".")[1]));
    const expiry = payload.exp; // in seconds
    const now = Math.floor(Date.now() / 1000);
    // Consider token expired if it expires in less than 120 seconds
    console.log(expiry - now);
    return expiry - now < 100;
  } catch (error) {
    // If we can't parse the token, consider it expired
    return true;
  }
}

// Refresh token function
export const refreshToken = async (token) => {
  try {
    const refreshToken = readRefreshToken();
    if (!refreshToken) {
      clearTokens();
      throw new Error("No refresh token available");
    }

    const url = RestURL + "auth/refresh-token";
    const timestampHeader = openAPIHeader();
    const headers = {
      "Content-type": "application/json; charset=UTF-8",
      ...timestampHeader,
    };

    if (token) {
      headers.Authorization = "Bearer " + token;
    }

    const response = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({ token: refreshToken }),
    });

    if (response.status === 201) {
      const data = await response.json();
      storeTokens(data.token.access_token, refreshToken);
      return data.token.access_token;
    } else {
      clearTokens();
      throw new Error("Failed to refresh token");
    }
  } catch (error) {
    clearTokens();
    throw error;
  }
};

export const setHeader = async (
  headers,
  tokenOverride = "",
  options = {},
) => {
  const { requireAuth = false } = options || {};
  let token = tokenOverride || readToken();

  const urlParams = new URLSearchParams(window.location.search);
  const tkn = urlParams.get("tkn");
  if (tkn) {
    storeTokens(tkn);
    token = tkn;
  }

  // Check if token is expired and refresh if needed
  if (token && isTokenExpired(token)) {
    try {
      token = await refreshToken(token);
    } catch (error) {
      // If refresh fails, clear tokens and continue with no token
      clearTokens();
      token = null;
    }
  }

  if (requireAuth && !token) {
    const error = new Error("Authentication required");
    error.status = 401;
    error.statusCode = 401;
    throw error;
  }

  const timestampHeader = openAPIHeader();

  headers = {
    "Content-type": "application/json; charset=UTF-8",
    ...headers,
    ...timestampHeader,
  };

  // add enquire_id to headers
  const enquire_id = getSessionStorage(SessionItem.ENQUIRY_ID);
  if (enquire_id) {
    headers = {
      ...headers,
      "X-Enquiry-Id": enquire_id,
    };
  }

  if (token) {
    headers = {
      ...headers,
      Authorization: "Bearer " + token,
    };
  }
  return headers;
};

export const responseHandler = async (res, { silent = false } = {}) => {
  const apiName = (() => {
    try {
      const url = new URL(res.url);
      return url.pathname.replace(/^\/+/, "");
    } catch {
      return res?.url || "";
    }
  })();
  const shouldTrackApiFailed =
    apiName !== "users/token/userDetails" && !apiName.startsWith("quotes/");
  const trackApiFailedIfAllowed = (properties) => {
    if (!shouldTrackApiFailed) return;
    trackApiFailed(properties);
  };
  const toastErrorIfAllowed = (message) => {
    if (silent) return;
    toast.error(message);
  };

  const redirectDashboardForbidden = (data) => {
    if (typeof window === "undefined") return false;
    if (res.status !== 403) return false;
    if (data?.message !== "User not allowed") return false;
    if (!window.location?.pathname?.startsWith("/dashboard")) return false;
    if (window.location.pathname === "/dashboard") return false;

    window.location.replace("/dashboard");
    return true;
  };

  if (res.status == 401) {
    // toast.error("Your session has expired");
    trackApiFailedIfAllowed({
      api_name: apiName,
      error_message: res.statusText || "Unauthorized",
    });
    return res;
  } else if (res.status == 429) {
    toastErrorIfAllowed("You have exceeded the maximum number of attempts");
    trackApiFailedIfAllowed({
      api_name: apiName,
      error_message: "You have exceeded the maximum number of attempts",
    });
  } else if (res.status == 413) {
    toastErrorIfAllowed("File size too large (max file size 15mb allowed)");
    trackApiFailedIfAllowed({
      api_name: apiName,
      error_message: "File size too large (max file size 15mb allowed)",
    });
  } else if (res.status >= 400 && res.status < 500) {
    const data = await res.json();
    if (redirectDashboardForbidden(data)) {
      trackApiFailedIfAllowed({
        api_name: apiName,
        error_message: data?.message || res.statusText,
      });
      return new Response(JSON.stringify(data), {
        status: res.status,
        statusText: res.statusText,
        headers: res.headers,
      });
    }
    toastErrorIfAllowed(`${data.message}`);
    trackApiFailedIfAllowed({
      api_name: apiName,
      error_message: data?.message || res.statusText,
    });
    return new Response(JSON.stringify(data), {
      status: res.status,
      statusText: res.statusText,
      headers: res.headers,
    });
  } else if (res.status >= 500) {
    const data = await res.json();
    toastErrorIfAllowed(`${data.message}`);
    trackApiFailedIfAllowed({
      api_name: apiName,
      error_message: data?.message || res.statusText,
    });
    return new Response(JSON.stringify(data), {
      status: res.status,
      statusText: res.statusText,
      headers: res.headers,
    });
  } else {
    return res;
  }
};

export const setHeaderForFileUpload = async (headers, options = {}) => {
  const { requireAuth = false } = options || {};
  let token = readToken();
  const timestampHeader = openAPIHeader();
  headers = { ...headers, ...timestampHeader };

  // set enquire_id
  const enquire_id = getSessionStorage(SessionItem.ENQUIRY_ID);
  if (enquire_id) {
    headers = {
      ...headers,
      "X-Enquiry-Id": enquire_id,
    };
  }
  // Check if token is expired and refresh if needed
  if (token && isTokenExpired(token)) {
    try {
      token = await refreshToken(token);
    } catch (error) {
      // If refresh fails, clear tokens and continue with no token
      clearTokens();
      token = null;
    }
  } 

  if (requireAuth && !token) {
    const error = new Error("Authentication required");
    error.status = 401;
    error.statusCode = 401;
    throw error;
  }

  if (token) {
    headers = {
      ...headers,
      Authorization: "Bearer " + token,
    };
  }
  return headers;
};

export const userDetails = async () => {
  const url = RestURL + "users/token/userDetails";
  const requestUserDetails = async () => {
    const headers = await setHeader({});
    return fetch(url, {
      method: "GET",
      headers,
    }).then(responseHandler);
  };

  const token = readToken();
  const refreshTokenValue = readRefreshToken();

  if (!token && !refreshTokenValue) {
    return { status: 401, statusCode: 401 };
  }

  let res = await requestUserDetails();

  if (res?.status !== 401) {
    return res.json();
  }

  if (!readRefreshToken()) {
    return { status: 401, statusCode: 401 };
  }

  try {
    await refreshToken(readToken());
    res = await requestUserDetails();
    if (res?.status === 401) {
      return { status: 401, statusCode: 401 };
    }
    return res.json();
  } catch {
    return { status: 401, statusCode: 401 };
  }
};

export const addClient = async (body) => {
  const url = RestURL + "auth/create-client-or-login";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  }).then(responseHandler);
};

export const addClientAndSendOtp = async (body) => {
  const url = RestURL + "user-company/create-user-and-send-otp-website";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  }).then(responseHandler);
};

export const saveUserCompany = async (body) => {
  const url = RestURL + "user-company/create-or-update-company";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const loginClient = async (body) => {
  const url = RestURL + "auth/client-dashboard-login";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  }).then(responseHandler);
};

export const updateClient = async (id, body) => {
  const url = RestURL + "users/clients/" + id;
  let headers = await setHeader({});
  return fetch(url, {
    method: "PUT",
    headers,
    body: JSON.stringify(body),
  })
    .then(responseHandler)
    .then((res) => res.json());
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

export const sendOtp = async (body) => {
  const url = RestURL + "auth/send-mobile-otp";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const adminLogin = async (body) => {
  const url = RestURL + "auth/login";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  }).then(responseHandler);
};

export const sendEmailQuote = async (body) => {
  const url = RestURL + "email/quote-comparison";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const updateUserPolicy = async ({ id, body }) => {
  const url = RestURL + "policy/" + id;
  let headers = await setHeader({});
  return fetch(url, {
    method: "PUT",
    body: JSON.stringify(body),
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const updateUserPolicyFile = async (formData) => {
  const url = RestURL + "users/policies/image-upload";
  let headers = await setHeaderForFileUpload({});
  return fetch(url, {
    method: "POST",
    body: formData,
    headers: headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const updateUserProposalForm = async (formData) => {
  const url = RestURL + "users/proposalForm/image-upload";
  let headers = await setHeaderForFileUpload({});
  return fetch(url, {
    method: "POST",
    body: formData,
    headers: headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

// users/mandate-letter/image-upload
export const updateUserMandateLatter = async (formData) => {
  const url = RestURL + "users/mandate-letter/image-upload";
  let headers = await setHeaderForFileUpload({});
  return fetch(url, {
    method: "POST",
    body: formData,
    headers: headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const uploadUserProfileImage = async (file) => {
  const url = RestURL + "users/profile-image-upload";
  const formData = new FormData();
  formData.append("file", file);

  let headers = await setHeaderForFileUpload({});
  return fetch(url, {
    method: "POST",
    body: formData,
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

// users/signature-image-upload
export const uploadUserSignatureImage = async ({ file, companyId }) => {
  const url = RestURL + "users/signature-image-upload";
  const formData = new FormData();
  formData.append("file", file);
  formData.append("companyId", companyId);

  let headers = await setHeaderForFileUpload({});
  return fetch(url, {
    method: "POST",
    body: formData,
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

// user-company/documents
export const createUserCompanyDocument = async (body) => {
  const url = RestURL + "user-company/documents";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  })
    .then(responseHandler)
    .then((res) => res.json());
};

// user-company/documents/by-user-company?companyId=
export const getUserCompanyDocumentsByCompanyId = async ({ companyId }) => {
  const url =
    RestURL +
    `user-company/documents/by-user-company?companyId=${encodeURIComponent(
      companyId
    )}`;
  let headers = await setHeader({});
  return fetch(url, {
    method: "GET",
    headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

// user-company/documents/:id
export const updateUserCompanyDocument = async ({ id, body }) => {
  const url = RestURL + `user-company/documents/${id}`;
  const headers = await setHeader({});
  return fetch(url, {
    method: "PUT",
    headers,
    body: JSON.stringify(body),
  })
    .then(responseHandler)
    .then((res) => res.json());
};

export const updateProposalFileAnswer = async (body) => {
  const url = RestURL + "policy/additional-file";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    body: JSON.stringify(body),
    headers: headers,
  })
    .then(responseHandler)
    .then((res) => res.json());
};

// Logout API
export const logout = async () => {
  const url = RestURL + "users/logout";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    headers,
  })
    .then(responseHandler)
    .then((res) => {
      // Clear tokens after successful logout
      clearTokens();
      return res.json();
    });
};

// Added callback request function
export const requestCallback = async (phone) => {
  const url = RestURL + "lead-square/callback-request";
  let headers = await setHeader({});
  return fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify({ phone }),
  }).then(responseHandler);
};
