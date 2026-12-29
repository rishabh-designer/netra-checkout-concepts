const FUTURE_GENERALI_STRING_FIELD_NAMES = [
  "TransactionID",
  "PaymentOption",
  "ResponseURL",
  "ProposalNumber",
  "UserIdentifier",
  "FirstName",
  "LastName",
  "Email",
  "CheckSum",
];

export const trimFutureGeneraliStringValue = (value) =>
  typeof value === "string" ? value.trim() : value;

export const normalizeFutureGeneraliPaymentRequest = (value) => {
  if (typeof value === "string") return value.trim();

  if (Array.isArray(value)) {
    return value.map((item) => normalizeFutureGeneraliPaymentRequest(item));
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        normalizeFutureGeneraliPaymentRequest(item),
      ]),
    );
  }

  return value;
};

export const normalizeFutureGeneraliOrderSummary = (orderSummaryData) => {
  if (!orderSummaryData || typeof orderSummaryData !== "object") {
    return orderSummaryData;
  }

  const userDetails = orderSummaryData.userDetails || {};

  return {
    ...orderSummaryData,
    transaction_id: trimFutureGeneraliStringValue(
      orderSummaryData.transaction_id,
    ),
    payment_option: trimFutureGeneraliStringValue(
      orderSummaryData.payment_option,
    ),
    proposal_number: trimFutureGeneraliStringValue(
      orderSummaryData.proposal_number,
    ),
    checksum: trimFutureGeneraliStringValue(orderSummaryData.checksum),
    userDetails: {
      ...userDetails,
      postUrl: trimFutureGeneraliStringValue(userDetails.postUrl),
      bkUserIdentifier: trimFutureGeneraliStringValue(
        userDetails.bkUserIdentifier,
      ),
      firstName: trimFutureGeneraliStringValue(userDetails.firstName),
      lastName: trimFutureGeneraliStringValue(userDetails.lastName),
      email: trimFutureGeneraliStringValue(userDetails.email),
    },
  };
};

export const getFutureGeneraliPaymentFields = (
  orderSummaryData = {},
  hostname = "",
) => ({
  TransactionID: trimFutureGeneraliStringValue(orderSummaryData?.transaction_id),
  PaymentOption: trimFutureGeneraliStringValue(orderSummaryData?.payment_option),
  ResponseURL: trimFutureGeneraliStringValue(
    hostname ? `https://${hostname}/payment-status/` : "",
  ),
  ProposalNumber: trimFutureGeneraliStringValue(
    orderSummaryData?.proposal_number,
  ),
  PremiumAmount: orderSummaryData?.total_premium,
  UserIdentifier: trimFutureGeneraliStringValue(
    orderSummaryData?.userDetails?.bkUserIdentifier,
  ),
  UserId: orderSummaryData?.userDetails?.bkUserId,
  FirstName: trimFutureGeneraliStringValue(
    orderSummaryData?.userDetails?.firstName,
  ),
  LastName: trimFutureGeneraliStringValue(
    orderSummaryData?.userDetails?.lastName,
  ),
  Mobile: orderSummaryData?.userDetails?.mobile,
  Email: trimFutureGeneraliStringValue(orderSummaryData?.userDetails?.email),
  CheckSum: trimFutureGeneraliStringValue(orderSummaryData?.checksum),
  PostUrl: trimFutureGeneraliStringValue(orderSummaryData?.userDetails?.postUrl),
});

export const trimFutureGeneraliPaymentForm = (form) => {
  if (!form?.elements) return;

  FUTURE_GENERALI_STRING_FIELD_NAMES.forEach((fieldName) => {
    const field = form.elements.namedItem(fieldName);
    if (field && typeof field.value === "string") {
      field.value = field.value.trim();
    }
  });
};
