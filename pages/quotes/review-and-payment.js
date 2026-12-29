import React, { useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import Head from "next/head";
import Image from "next/image";
import Link from "next/link";
import { Form } from "react-bootstrap";
import { useSearchParams } from "next/navigation";
import HeaderPlain from "@/component/v3/HeaderPlain";
import FooterPlain from "@/component/v3/FooterPlain";
import FormDetailCard from "@/component/v4/FormElements/FormDetailCard";
import CommonModal from "@/component/v4/CommonModal";
import SuccessIcon from "@/component/v3/Icons/SuccessIcon";
import FailedIcon from "@/component/v3/Icons/FailedIcon";
import { getQuoteBaseDetailsByUUID } from "@/services/productService";
import { getWorkerRiskDetailsAnswer } from "@/services/tpService";
import {
  getAuthTokensFromPayload,
  otpVerify,
  sendOtp,
  storeTokens,
  waitForReadableToken,
} from "@/services/clientService";
import {
  initiateCholaPayment,
  initiateInsurerPayment,
} from "@/services/paymentService";

import styles from "./ReviewAndPayment.module.css";

// Toggle OTP verification for an expired payment link. When false, an
// expired link goes straight to the initiateCholaPayment regenerate flow.
const REQUIRE_OTP_FOR_EXPIRED_LINK = false;

const parseAmount = (value) => {
  const amount = Number(String(value ?? "").replace(/[^\d.-]/g, ""));
  return Number.isFinite(amount) ? amount : 0;
};

const formatCurrency = (value) => {
  const amount = parseAmount(value);
  return amount.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  });
};

const formatNumber = (value) => {
  const amount = parseAmount(value);
  return amount ? amount.toLocaleString("en-IN") : "";
};

export default function ReviewAndPayment() {
  const searchParams = useSearchParams();
  const [isPaytmLoading, setIsPaytmLoading] = useState(false);
  const [error, setError] = useState("");
  const [isQuoteLoading, setIsQuoteLoading] = useState(false);
  const [workerDetails, setWorkerDetails] = useState(null);
  const [baseDetails, setBaseDetails] = useState(null);
  const [isMobileVerified, setIsMobileVerified] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpUuid, setOtpUuid] = useState("");
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");
  const [isRegeneratingPayment, setIsRegeneratingPayment] = useState(false);
  const [regeneratedCheckout, setRegeneratedCheckout] = useState(null);
  const [now, setNow] = useState(() => dayjs());

  useEffect(() => {
    const intervalId = setInterval(() => setNow(dayjs()), 1000);
    return () => clearInterval(intervalId);
  }, []);

  const paymentDetails = useMemo(
    () => ({
      quote_uuid: searchParams.get("quote_uuid") || "",
      order_id: searchParams.get("order_id") || "",
      txn_token: searchParams.get("txn_token") || "",
      paytm_payment_url: searchParams.get("paytm_payment_url") || "",
    }),
    [searchParams],
  );

  useEffect(() => {
    let isMounted = true;

    const fetchQuoteDetails = async () => {
      if (!paymentDetails.quote_uuid) {
        setWorkerDetails(null);
        setBaseDetails(null);
        return;
      }

      setIsQuoteLoading(true);

      try {
        const [workerData, baseData] = await Promise.all([
          getWorkerRiskDetailsAnswer(paymentDetails.quote_uuid, {
            silent: true,
          }).catch(() => null),
          getQuoteBaseDetailsByUUID({
            quote_uuid: paymentDetails.quote_uuid,
            silent: true,
          }).catch(() => null),
        ]);

        if (isMounted) {
          setWorkerDetails(workerData && Object.keys(workerData).length ? workerData : null);
          setBaseDetails(baseData && Object.keys(baseData).length ? baseData : null);
        }
      } catch {
        if (isMounted) {
          setWorkerDetails(null);
          setBaseDetails(null);
        }
      } finally {
        if (isMounted) {
          setIsQuoteLoading(false);
        }
      }
    };

    fetchQuoteDetails();

    return () => {
      isMounted = false;
    };
  }, [paymentDetails.quote_uuid]);

  const latestQuotePaymentDetails = baseDetails?.quote_payment_details || {};
  const quotePaymentsList = Array.isArray(baseDetails?.quote_payments)
    ? baseDetails.quote_payments
    : [];
  const matchedQuotePayment =
    paymentDetails.order_id
      ? quotePaymentsList.find(
          (item) =>
            item?.transaction_id === paymentDetails.order_id ||
            item?.order_id === paymentDetails.order_id,
        )
      : null;
  const quotePaymentDetails = matchedQuotePayment || latestQuotePaymentDetails;
  const derivedCheckoutDetails = {
    gateway: quotePaymentDetails?.payment_option || "PAYTM",
    order_id:
      quotePaymentDetails?.order_id ||
      quotePaymentDetails?.transaction_id ||
      "",
    txn_token:
      paymentDetails.txn_token || quotePaymentDetails?.txn_token || "",
    amount:
      quotePaymentDetails?.total_premium ||
      "",
    paytm_payment_url:
      paymentDetails.paytm_payment_url ||
      quotePaymentDetails?.payment_url ||
      "",
    clientId: "",
    encData: "",
    checkoutUrl: "",
  };
  const checkoutDetails = regeneratedCheckout || derivedCheckoutDetails;
  const isFreeChargePayment =
    String(checkoutDetails.gateway || "").toUpperCase() === "FREECHARGE";
  const missingPaymentDetails = isFreeChargePayment
    ? !checkoutDetails.order_id || !checkoutDetails.amount
    : !checkoutDetails.order_id ||
      !checkoutDetails.txn_token ||
      !checkoutDetails.amount ||
      !checkoutDetails.paytm_payment_url;
  const policyDetails = baseDetails?.policy_details || {};
  const isPolicyCreated = Boolean(policyDetails?.id);
  const shouldShowQuoteLoading = isQuoteLoading && !baseDetails;
  const baseDetailsError =
    baseDetails &&
    typeof baseDetails === "object" &&
    Number(baseDetails.statusCode) >= 400
      ? baseDetails
      : null;
  const paymentStatus = (
    quotePaymentDetails?.final_status ||
    quotePaymentDetails?.initial_status ||
    ""
  )
    .toString()
    .trim()
    .toLowerCase();
  const isPaymentSuccessful = ["success", "successful", "paid"].includes(
    paymentStatus,
  );
  const isAlreadyPaid = isPolicyCreated || isPaymentSuccessful;
  const isUserCancelled = ["usercancelled", "cancelled"].includes(
    paymentStatus,
  );
  const isPaymentFailed =
    !isAlreadyPaid && ["failed", "failure", "usercancelled", "cancelled"].includes(
      paymentStatus,
    );
  const quotePaymentUpdatedAt =
    quotePaymentDetails?.updated_at || quotePaymentDetails?.updatedAt || "";
  const paymentLinkExpiresAt = quotePaymentUpdatedAt
    ? dayjs(quotePaymentUpdatedAt).add(15, "minute")
    : null;
  const paymentLinkRemainingSeconds = paymentLinkExpiresAt
    ? Math.max(0, paymentLinkExpiresAt.diff(now, "second"))
    : 0;
  const isExpiredLink =
    Boolean(quotePaymentUpdatedAt) && paymentLinkRemainingSeconds <= 0;
  const isInvalidLink = !shouldShowQuoteLoading && Boolean(baseDetailsError);
  const mobileNumber = baseDetails?.user_details?.mobile || "";
  const showOtpVerification =
    REQUIRE_OTP_FOR_EXPIRED_LINK &&
    !shouldShowQuoteLoading &&
    !isAlreadyPaid &&
    !baseDetailsError &&
    isExpiredLink &&
    !isMobileVerified;
  const canAttemptPayment =
    !isAlreadyPaid &&
    !isPaymentFailed &&
    (isFreeChargePayment
      ? Boolean(baseDetails?.quote_item_uuid)
      : isExpiredLink
        ? Boolean(baseDetails?.quote_item_uuid)
        : !missingPaymentDetails);

  const premiumAmount = parseAmount(quotePaymentDetails?.net_premium);
  const gstAmount =
    parseAmount(quotePaymentDetails?.gst) || premiumAmount * 0.18;
  const totalAmount =
    parseAmount(checkoutDetails.amount) ||
    parseAmount(quotePaymentDetails?.total_premium) ||
    premiumAmount + gstAmount;
  const productData = baseDetails?.product_detail || {};
  const productName = productData?.name || "Selected policy";
  const productImage = productData?.image;
  const userDetailRows = [
    {
      label: "Full Name",
      value: baseDetails?.user_details?.name,
    },
    {
      label: "Company Name",
      value: baseDetails?.company_details?.name,
    },
    {
      label: "Mobile Number",
      value: baseDetails?.user_details?.mobile,
    },
    {
      label: "Email Address",
      value: baseDetails?.user_details?.email,
    },
  ].filter((item) => item.value);
  const insurerName =
    baseDetails?.insurer_details?.name ||
    "Selected insurer";
  const insurerImage = baseDetails?.insurer_details?.image;
  const skillDetails = workerDetails?.skillDetails || [];
  const totalWorkers = skillDetails.reduce(
    (total, item) => total + parseAmount(item?.number_of_workers),
    0,
  );
  const monthlySalary =
    skillDetails.length === 1
      ? parseAmount(skillDetails[0]?.avg_monthly_salary) > 0
        ? formatCurrency(skillDetails[0]?.avg_monthly_salary)
        : ""
      : skillDetails
          .filter((item) => parseAmount(item?.avg_monthly_salary) > 0)
          .map((item) => formatCurrency(item.avg_monthly_salary))
          .join(", ");
  const workerDetailRows = [
    {
      label: "Occupancy",
      value:
        workerDetails?.occupancy_answer_text ||
        workerDetails?.occupancy_stored_value,
    },
    {
      label: "Worker Type",
      value:
        workerDetails?.occupation_answer_text ||
        workerDetails?.occupation_stored_value,
    },
    {
      label: "Number of Workers",
      value: totalWorkers ? formatNumber(totalWorkers) : "",
    },
    {
      label: "Monthly Salary of Worker",
      value: monthlySalary,
    },
    {
      label: "Risk Location",
      value: workerDetails?.risk_location,
      fullWidth: true,
    },
    {
      label: "State",
      value: workerDetails?.state_name,
    },
    {
      label: "City",
      value: workerDetails?.city_district_name,
    },
    {
      label: "Risk PIN Code",
      value: workerDetails?.pincode,
    },
  ].filter((item) => item.value);
  const successDetailRows = [
    {
      label: "Company Name",
      value: baseDetails?.company_details?.name,
    },
    {
      label: "Total Cost",
      value: formatCurrency(totalAmount),
    },
  ].filter((item) => item.value);

  const startPaytmPayment = (overrideCheckoutDetails, hasAutoRetried = false) => {
    const details = overrideCheckoutDetails || checkoutDetails;

    setError("");

    if (isAlreadyPaid) {
      setError("");
      return;
    }

    if (
      !details.order_id ||
      !details.txn_token ||
      !details.amount ||
      !details.paytm_payment_url
    ) {
      setError("Payment details are missing. Please contact BimaKavach support.");
      return;
    }

    setIsPaytmLoading(true);

    // Paytm's CheckoutJS keeps stale internal state after the modal is
    // closed, so reusing the same script/singleton silently fails to
    // reopen it. Drop any previous script tag and the global so every
    // attempt gets a fresh SDK instance, same as a full page reload.
    document
      .querySelectorAll(`script[src="${details.paytm_payment_url}"]`)
      .forEach((node) => node.remove());
    delete window.Paytm;

    const openCheckout = () => {
      const checkout = window?.Paytm?.CheckoutJS;

      if (!checkout) {
        if (!hasAutoRetried) {
          setIsPaytmLoading(false);
          handleRegenerateAndPay(true);
          return;
        }
        setIsPaytmLoading(false);
        setError("Unable to load Paytm checkout. Please try again.");
        return;
      }

      const config = {
        root: "",
        flow: "DEFAULT",
        data: {
          orderId: details.order_id,
          token: details.txn_token,
          tokenType: "TXN_TOKEN",
          amount: String(details.amount),
        },
        handler: {
          notifyMerchant: (eventName) => {
            if (eventName === checkout?.NOTIFY_MERCHANT_EVENTS?.APP_CLOSED) {
              setIsPaytmLoading(false);
            }
          },
        },
      };

      checkout.onLoad(() => {
        checkout
          .init(config)
          .then(() => checkout.invoke())
          .catch(() => {
             if (!hasAutoRetried) {
              setIsPaytmLoading(false);
              handleRegenerateAndPay(true);
              return;
            }
            setIsPaytmLoading(false);
            setError("Unable to start Paytm checkout. Please try again.");
          });
      });
    };

    const script = document.createElement("script");
    script.type = "application/javascript";
    script.src = details.paytm_payment_url;
    script.crossOrigin = "anonymous";
    script.onload = openCheckout;
    script.onerror = () => {
      if (!hasAutoRetried) {
        setIsPaytmLoading(false);
        handleRegenerateAndPay(true);
        return;
      }

      setIsPaytmLoading(false);
      setError("Unable to load Paytm checkout. Please try again.");
    };
    document.body.appendChild(script);
  };

  const startFreeChargePayment = (details) => {
    if (
      !details?.clientId ||
      !details?.encData ||
      !details?.checkoutUrl
    ) {
      setError("FreeCharge payment details are missing. Please try again.");
      return;
    }

    setIsPaytmLoading(true);
    const form = document.createElement("form");
    form.method = "POST";
    form.action = details.checkoutUrl;
    form.style.display = "none";

    const fields = {
      clientId: details.clientId,
      encData: details.encData,
    };
    Object.entries(fields).forEach(([name, value]) => {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = name;
      input.value = value;
      form.appendChild(input);
    });

    document.body.appendChild(form);
    form.submit();
  };

  const handleSendOtp = async () => {
    if (!mobileNumber) {
      setError("Mobile number is not available. Please contact BimaKavach support.");
      return;
    }

    setError("");
    setOtpError("");
    setIsSendingOtp(true);

    try {
      const res = await sendOtp({
        mobile: mobileNumber,
        user_uuid: baseDetails?.user_details?.uuid || "",
      });

      if (res?.otp_uuid) {
        setOtpUuid(res.otp_uuid);
        setOtp("");
        setShowOtpModal(true);
      } else {
        setError("Unable to send OTP. Please try again.");
      }
    } catch {
      setError("Unable to send OTP. Please try again.");
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (otp.length !== 6) {
      setOtpError("Enter the 6-digit OTP.");
      return;
    }

    setOtpError("");
    setIsVerifyingOtp(true);

    try {
      const response = await otpVerify({
        mobile: mobileNumber,
        otp,
        otp_uuid: otpUuid,
      });
      const data = await response.json();

      if (data?.user) {
        const { accessToken, refreshToken } = getAuthTokensFromPayload(data);
        storeTokens(accessToken, refreshToken);
        await waitForReadableToken(accessToken);
        setIsMobileVerified(true);
        setShowOtpModal(false);
      } else {
        setOtpError("The OTP entered is incorrect.");
      }
    } catch {
      setOtpError("Unable to verify OTP. Please try again.");
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleRegenerateAndPay = async (isAutoRetry = false) => {
    const quoteItemUuid = baseDetails?.quote_item_uuid;

    setError("");

    if (!quoteItemUuid) {
      setError("Unable to process payment. Please contact BimaKavach support.");
      return;
    }

    setIsRegeneratingPayment(true);

    try {
      const insurerResponse = await initiateInsurerPayment({
        quote_item_uuid: quoteItemUuid,
      });
      const transactionId = insurerResponse?.transaction_id;

      if (!transactionId) {
        setError("Unable to initiate payment. Please contact BimaKavach support.");
        return;
      }

      const cholaResponse = await initiateCholaPayment({
        quote_item_uuid: quoteItemUuid,
        transaction_id: transactionId,
      });

      const isFreeCharge =
        String(cholaResponse?.gateway || "").toUpperCase() === "FREECHARGE";
      if (
        !cholaResponse?.order_id ||
        (isFreeCharge
          ? !cholaResponse?.clientId ||
            !cholaResponse?.encData ||
            !cholaResponse?.checkoutUrl
          : !cholaResponse?.txn_token || !cholaResponse?.paytm_payment_url)
      ) {
        setError("Unable to initiate payment. Please contact BimaKavach support.");
        return;
      }

      const freshCheckoutDetails = isFreeCharge
        ? {
            gateway: "FREECHARGE",
            order_id: cholaResponse.order_id,
            amount: cholaResponse.amount,
            clientId: cholaResponse.clientId,
            encData: cholaResponse.encData,
            checkoutUrl: cholaResponse.checkoutUrl,
          }
        : {
            gateway: "PAYTM",
            order_id: cholaResponse.order_id,
            txn_token: cholaResponse.txn_token,
            amount: cholaResponse.amount,
            paytm_payment_url: cholaResponse.paytm_payment_url,
          };

      setRegeneratedCheckout(freshCheckoutDetails);
      if (isFreeCharge) {
        startFreeChargePayment(freshCheckoutDetails);
      } else {
        startPaytmPayment(freshCheckoutDetails, isAutoRetry);
      }
    } catch {
      setError("Unable to initiate payment. Please try again or contact BimaKavach support.");
    } finally {
      setIsRegeneratingPayment(false);
    }
  };

  return (
    <>
      <Head>
        <title>Review and Payment | BimaKavach</title>
        <meta name="robots" content="noindex" />
      </Head>
      <HeaderPlain />
      <main className={styles.reviewPage}>
        <div className="container">
          {shouldShowQuoteLoading ? (
            <div className={styles.loadingCenter}>
              <div className={styles.loadingCard}>
                <div className={styles.loadingSpinner} />
                <h1 className="font28-b text-secondary m-0">
                  Loading payment details
                </h1>
                <p className={styles.loadingCopy}>
                  Please wait while we fetch your quote and payment information.
                </p>
                <div className={styles.loadingGrid} aria-hidden="true">
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            </div>
          ) : isAlreadyPaid ? (
            <div className={styles.successCenter}>
              <div className={styles.alreadyPaidCard}>
                <div className={styles.successIcon}>
                  <SuccessIcon />
                </div>
                <h1 className="font28-b text-secondary m-0">
                  Payment Received
                </h1>
                <p className={styles.successCopy}>
                  Namaste {baseDetails?.user_details?.name || "there"}.{" "}
                  We have already received payment for order ID{" "}
                  <span>#{checkoutDetails.order_id || "-"}</span>. Please visit
                  your dashboard for more details.
                </p>

                <div className={styles.successPolicyRow}>
                  <div className={styles.successPolicyItem}>
                    {productImage && (
                      <Image
                        src={productImage}
                        width={44}
                        height={44}
                        alt={productName}
                      />
                    )}
                    <div>
                      <span>Product</span>
                      <strong>{productName}</strong>
                    </div>
                  </div>
                  <div className={styles.successPolicyItem}>
                    {insurerImage && (
                      <Image
                        src={insurerImage}
                        width={88}
                        height={32}
                        alt={insurerName}
                      />
                    )}
                    <div>
                      <span>Insurer</span>
                      <strong>{insurerName}</strong>
                    </div>
                  </div>
                </div>

                <div className={styles.successDetailGrid}>
                  {successDetailRows.map((item) => (
                    <div className={styles.successDetailItem} key={item.label}>
                      <span>{item.label}</span>
                      <strong>{item.value}</strong>
                    </div>
                  ))}
                </div>
                <Link className={styles.successCta} href="/dashboard/login">
                  Visit Dashboard
                </Link>
              </div>
            </div>
          ) : isInvalidLink ? (
            <div className={styles.successCenter}>
              <div className={`${styles.alreadyPaidCard} ${styles.failedCard}`}>
                <div className={`${styles.successIcon} ${styles.failedIcon}`}>
                  <FailedIcon />
                </div>
                <h1 className="font28-b text-secondary m-0">
                  Invalid Payment Link
                </h1>
                <p className={styles.successCopy}>
                  This payment link appears to be invalid or has been
                  altered. Please use the original link shared with you, or
                  reach out to us at{" "}
                  <Link href="mailto:support@bimakavach.com">
                    support@bimakavach.com
                  </Link>{" "}
                  for help.
                </p>
              </div>
            </div>
          ) : isPaymentFailed ? (
            <div className={styles.successCenter}>
              <div className={`${styles.alreadyPaidCard} ${styles.failedCard}`}>
                <div className={`${styles.successIcon} ${styles.failedIcon}`}>
                  <FailedIcon />
                </div>
                <h1 className="font28-b text-secondary m-0">
                  Payment Failed
                </h1>
                <p className={styles.successCopy}>
                  Namaste {baseDetails?.user_details?.name || "there"}.{" "}
                  Your payment for order ID{" "}
                  <span>#{checkoutDetails.order_id || "-"}</span>{" "}
                  {isUserCancelled
                    ? "was cancelled before it could be completed."
                    : "could not be completed."}{" "}
                  Please contact BimaKavach support for assistance.
                </p>

                <div className={styles.successPolicyRow}>
                  <div className={styles.successPolicyItem}>
                    {productImage && (
                      <Image
                        src={productImage}
                        width={44}
                        height={44}
                        alt={productName}
                      />
                    )}
                    <div>
                      <span>Product</span>
                      <strong>{productName}</strong>
                    </div>
                  </div>
                  <div className={styles.successPolicyItem}>
                    {insurerImage && (
                      <Image
                        src={insurerImage}
                        width={88}
                        height={32}
                        alt={insurerName}
                      />
                    )}
                    <div>
                      <span>Insurer</span>
                      <strong>{insurerName}</strong>
                    </div>
                  </div>
                </div>

                <div className={styles.successDetailGrid}>
                  {successDetailRows.map((item) => (
                    <div className={styles.successDetailItem} key={item.label}>
                      <span>{item.label}</span>
                      <strong>{item.value}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className={styles.reviewGrid}>
            <section className={styles.heroPanel}>
              <p className={styles.eyebrow}>Secure Payment</p>
              <h1 className={`font28-b text-secondary d-inline-block ${styles.title}`}>
                Review and complete payment
              </h1>
              <p className={styles.description}>
                Confirm your quote and payment details before continuing to payment.
              </p>

              {showOtpVerification && (
                <div className={styles.warning}>
                  Please verify your registered mobile number to continue
                  with the payment.
                </div>
              )}

              <div className={styles.formCardStack}>
                {userDetailRows.length > 0 && (
                  <FormDetailCard
                    customClass={styles.reviewFormCard}
                    title="User Details"
                    details={userDetailRows}
                    isInitiallyExpanded
                  />
                )}
                {workerDetailRows.length > 0 && (
                  <FormDetailCard
                    customClass={styles.reviewFormCard}
                    title="Project Details"
                    details={workerDetailRows}
                    isInitiallyExpanded
                  />
                )}
              </div>

              {error && <div className={styles.error}>{error}</div>}
            </section>

            <aside className={styles.summaryRail}>
              <div className={styles.productHeader}>
                {productImage && (
                  <Image
                    src={productImage}
                    width={52}
                    height={52}
                    alt={productName}
                    className={styles.productImage}
                  />
                )}
                <div>
                  <div className={styles.productKicker}>Product</div>
                  <div className={styles.productName}>
                    {isQuoteLoading ? "Loading quote..." : productName}
                  </div>
                </div>
              </div>

              <div className={styles.summaryCard}>
                <div className={styles.summaryHeader}>
                  <h2 className={styles.summaryTitle}>Review Summary</h2>
                </div>
                <div className={styles.summaryBody}>
                  <div className={styles.insurerBlock}>
                    {insurerImage && (
                      <Image
                        src={insurerImage}
                        width={115}
                        height={38}
                        alt={insurerName}
                        className={styles.insurerLogo}
                      />
                    )}
                    <div className={styles.insurerName}>
                      {isQuoteLoading ? "Fetching insurer" : insurerName}
                    </div>
                  </div>

                  <h3 className={styles.sectionLabel}>Price Details</h3>
                  <div className={styles.priceRows}>
                    <div className={styles.priceRow}>
                      <span>Order ID</span>
                      <span>{checkoutDetails.order_id || "-"}</span>
                    </div>
                    <div className={styles.priceRow}>
                      <span>Premium</span>
                      <span>{formatCurrency(premiumAmount)}</span>
                    </div>
                    <div className={styles.priceRow}>
                      <span>GST (18%)</span>
                      <span>{formatCurrency(gstAmount)}</span>
                    </div>
                    <div className={styles.divider} />
                    <div className={styles.totalRow}>
                      <span>Total Cost</span>
                      <span>{formatCurrency(totalAmount)}</span>
                    </div>
                  </div>
                </div>
                <div className={styles.summaryFooter}>
                  {showOtpVerification ? (
                    <button
                      type="button"
                      className={styles.payButton}
                      onClick={handleSendOtp}
                      disabled={isSendingOtp || !mobileNumber}
                    >
                      {isSendingOtp ? "Sending OTP..." : "Verify Number"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className={styles.payButton}
                      onClick={
                        isExpiredLink || isFreeChargePayment
                          ? () => handleRegenerateAndPay()
                          : () => startPaytmPayment()
                      }
                      disabled={
                        isPaytmLoading ||
                        isRegeneratingPayment ||
                        !canAttemptPayment
                      }
                    >
                      {isRegeneratingPayment
                        ? "Initiating Payment..."
                        : isPaytmLoading
                          ? "Opening Payment..."
                          : "Pay Now"}
                    </button>
                  )}
                </div>
              </div>
            </aside>
          </div>
          )}
        </div>
      </main>
      <FooterPlain />

      <CommonModal
        show={showOtpModal}
        handleClose={() => setShowOtpModal(false)}
        backgroundClose
        centered
        title="Enter OTP"
      >
        <p className={styles.successCopy}>
          An OTP has been sent to {mobileNumber}.
        </p>
        <Form.Control
          type="text"
          inputMode="numeric"
          maxLength={6}
          value={otp}
          placeholder="Enter 6-digit OTP"
          onChange={(event) => {
            setOtp(event.target.value.replace(/\D/g, "").slice(0, 6));
            setOtpError("");
          }}
          className="mb-3"
        />
        {otpError && <div className={styles.error}>{otpError}</div>}
        <button
          type="button"
          className={styles.payButton}
          onClick={handleVerifyOtp}
          disabled={isVerifyingOtp || otp.length !== 6}
        >
          {isVerifyingOtp ? "Verifying..." : "Verify OTP"}
        </button>
        <button
          type="button"
          className={styles.payButton}
          onClick={handleSendOtp}
          disabled={isSendingOtp}
        >
          {isSendingOtp ? "Sending OTP..." : "Resend OTP"}
        </button>
      </CommonModal>
    </>
  );
}
