import React, { useContext, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/router";
import dayjs from "dayjs";
import StateContext from "@/StateContext";
import {
  updateFuturePayment,
  updateInsurerPayment,
} from "@/services/paymentService";
import { formatIndianCurrencyShort } from "@/utils/formatNumber";
import { trackPaymentCompleted } from "@/utils/analytics/mixpanel";

const PAYMENT_STATUS_CACHE_PREFIX = "payment-status-cache:";

const getPaymentStatusCacheKey = (cacheId) => {
  const normalizedId = String(cacheId || "").trim();
  if (!normalizedId) return "";
  return `${PAYMENT_STATUS_CACHE_PREFIX}${normalizedId}`;
};

const isSuccessfulPaymentStatus = (data) =>
  String(data?.initial_status || "").toLowerCase() === "success";

const readCachedPaymentStatus = (cacheId) => {
  if (typeof window === "undefined") return null;

  const cacheKey = getPaymentStatusCacheKey(cacheId);
  if (!cacheKey) return null;

  try {
    const cachedValue = localStorage.getItem(cacheKey);
    if (!cachedValue) return null;
    const cachedPaymentStatus = JSON.parse(cachedValue);

    if (!isSuccessfulPaymentStatus(cachedPaymentStatus)) {
      localStorage.removeItem(cacheKey);
      return null;
    }

    return cachedPaymentStatus;
  } catch (error) {
    console.error("Failed to read payment status cache:", error);
    return null;
  }
};

const writeCachedPaymentStatus = (cacheId, data) => {
  if (typeof window === "undefined") return;

  const cacheKey = getPaymentStatusCacheKey(cacheId);
  if (!cacheKey || !isSuccessfulPaymentStatus(data)) return;

  try {
    localStorage.setItem(cacheKey, JSON.stringify(data));
  } catch (error) {
    console.error("Failed to write payment status cache:", error);
  }
};

// The gateway's "UserCancelled" is shown and tracked as a failure.
const displayStatus = (data) =>
  data?.initial_status === "UserCancelled" ? "Failed" : data?.initial_status;

const money = (value) =>
  value?.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

/**
 * Payment status page logic, shared by the classic and BimaNetra pages: reads the
 * gateway callback, records it with the insurer, tracks it and builds PaymentSection's props.
 * `status` is "Success" | "Pending" | "In Progress" | "Failed", or undefined while loading.
 */
export default function usePaymentStatus() {
  const searchParam = useSearchParams();
  const router = useRouter();

  const { selectedQuote, currentProduct } = useContext(StateContext);

  const fallbackTransactionId = React.useMemo(() => {
    const txnIdFromSearchParams =
      searchParam.get("TxnId") ||
      searchParam.get("ORDERID") ||
      searchParam.get("transaction_id");

    if (txnIdFromSearchParams || typeof window === "undefined") {
      return null;
    }

    const normalizedHref = window.location.href.replace(/&#x3D;/g, "=");
    const normalizedParams = new URL(normalizedHref).searchParams;
    return (
      normalizedParams.get("transaction_id") ||
      normalizedParams.get("ORDERID") ||
      normalizedParams.get("TxnId") ||
      null
    );
  }, [searchParam]);

  const ResponseData = searchParam.get("ResponseData") || "";
  const TXNAMOUNT = searchParam.get("TXNAMOUNT") || "";
  const transaction_id =
    searchParam.get("transaction_id") ||
    searchParam.get("ORDERID") ||
    searchParam.get("TxnId") ||
    fallbackTransactionId ||
    null;
  const paymentStatusCacheId = transaction_id || ResponseData;

  const [paymentStatus, setPaymentStatus] = useState({});
  const paymentTracked = React.useRef(false);

  useEffect(() => {
    if (ResponseData || transaction_id) {
      const cachedPaymentStatus = readCachedPaymentStatus(paymentStatusCacheId);
      if (cachedPaymentStatus?.initial_status) {
        setPaymentStatus(cachedPaymentStatus);
        return;
      }
      saveResponse();
    }
  }, [ResponseData, paymentStatusCacheId, transaction_id]);

  useEffect(() => {
    if (!paymentStatus?.initial_status || paymentTracked.current) return;

    trackPaymentCompleted({
      fullUrl: window.location.href,
      status: displayStatus(paymentStatus),
      retryCount: 0,
      paymentId: paymentStatus.payment_id,
      orderId: transaction_id || paymentStatus.transaction_id,
    });
    paymentTracked.current = true;
  }, [paymentStatus, transaction_id]);

  const saveResponse = async () => {
    const body = {};

    if (ResponseData) {
      body.response = ResponseData;
    }

    if (transaction_id) body.transaction_id = transaction_id;

    const res =
      searchParam.get("ORDERID") || searchParam.get("TxnId") || fallbackTransactionId
        ? await updateInsurerPayment(body)
        : await updateFuturePayment(body);

    const data = await res.json();

    if (res.status === 200 || res.status === 201) {
      if (data.initial_status) {
        writeCachedPaymentStatus(paymentStatusCacheId, data);
        setTimeout(() => {
          setPaymentStatus(data);
        }, 3000);
      } else {
        router.push("/");
      }
    } else {
      router.push("/");
    }
  };

  const status = displayStatus(paymentStatus);
  const orderID = transaction_id || paymentStatus.transaction_id;
  const policy = paymentStatus?.policy_details || {};

  const sectionProps = {
    policyDetails: policy,
    paymentStatus: status,
    orderID,
    dateOfPayment: paymentStatus?.payment_date
      ? dayjs(paymentStatus.payment_date).format("MMMM D, YYYY")
      : dayjs().format("MMMM D, YYYY"),
    imageOfInsurer:
      selectedQuote?.insurer?.image ||
      policy?.insurer_details?.image ||
      paymentStatus?.insurer_details?.image,
    currentClientName: paymentStatus?.currentClient?.name,
    nameOfInsurer:
      selectedQuote?.insurer?.fullName ||
      selectedQuote?.insurer?.name ||
      policy?.insurer_details?.fullName ||
      policy?.insurer_details?.name ||
      "",
    imageOfProduct: currentProduct?.image || policy?.productImage,
    nameOfProduct: currentProduct?.name || policy?.policyName || "",
    policyStartDate: dayjs(policy?.policyStartDate).format("MMM DD, YYYY"),
    policyEndDate: dayjs(policy?.policyEndDate).format("MMM DD, YYYY"),
    limitOfLiability: paymentStatus?.limit_of_liability
      ? formatIndianCurrencyShort(paymentStatus?.limit_of_liability)
      : policy?.limitOfLiability
        ? formatIndianCurrencyShort(policy?.limitOfLiability)
        : null,
    totalSumInsured: policy?.totalSumInsured
      ? money(Number(policy?.totalSumInsured))
      : null,
    stamp_duty: paymentStatus?.stamp_duty ? money(paymentStatus?.stamp_duty) : "",
    totalAmount: money(TXNAMOUNT || paymentStatus?.total_premium),
  };

  return {
    paymentStatus,
    status,
    orderID,
    amount: Number(TXNAMOUNT || paymentStatus?.total_premium) || 0,
    sectionProps,
  };
}
