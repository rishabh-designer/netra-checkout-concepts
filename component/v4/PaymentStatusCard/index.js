import React, { useContext } from "react";
import Image from "next/image";
import { PAYMENT_STATUS } from "@/utils";

import ButtonItem from "@/component/v3/Button";
import PaymentDefaultIcon from "@/component/v4/Icons/PaymentDefaultIcon";
import PaymentSuccessIcon from "@/component/v4/Icons/PaymentSuccessIcon";
import PaymentPendingIcon from "@/component/v4/Icons/PaymentPendingIcon";
import PaymentFailedIcon from "@/component/v4/Icons/PaymentFailedIcon";
import PaymentSuccessBg from "@/component/v4/Icons/PaymentSuccessBg";
import PaymentSuccessBgMobile from "@/component/v4/Icons/PaymentSuccessBgMobile";
import PaymentFailedBg from "@/component/v4/Icons/PaymentFailedBg";
import PaymentFailedBgMobile from "@/component/v4/Icons/PaymentFailedBgMobile";
import PaymentPendingBgMobile from "@/component/v4/Icons/PaymentPendingBgMobile";
import DocumentIcon from "@/component/v4/Icons/DocumentIcon";
import ArrowRightIcon from "@/component/v4/Icons/ArrowRightIcon";
import DownloadIcon from "@/component/v3/Icons/DownloadIcon";

import style from "./style.module.css";
import StateContext from "@/StateContext";
import {
  POLICY_COPY_FILE,
  RISK_LETTER_FILE,
  downloadPolicyDocument,
  mandateSignHref,
} from "./policyActions";
import Link from "next/link";

export default function PaymentStatusCard({
  orderID,
  totalAmount,
  dateOfPayment,
  nameOfProduct,
  imageOfProduct,
  nameOfInsurer,
  imageOfInsurer,
  policyStartDate,
  policyEndDate,
  limitOfLiability,
  paymentStatus,
  totalSumInsured,
  policyDetails,
  currentClientName,
}) {
  const { currentClient = {}, currentProduct = {} } = useContext(StateContext);
  const currentProductId =
    currentProduct?.id || policyDetails?.product || policyDetails?.productId;
  const signHref = mandateSignHref(policyDetails, currentProductId);
  const [clientName, setClientName] = React.useState("");

  React.useEffect(() => {
    const client = JSON.parse(sessionStorage.getItem("currentClient") || "{}");
    if (client?.name) setClientName(client.name);
  }, []);

  const handleDownload = ({ isPolicyCopy }) =>
    isPolicyCopy
      ? downloadPolicyDocument(policyDetails?.policyCopy, POLICY_COPY_FILE)
      : downloadPolicyDocument(policyDetails?.riskLetter, RISK_LETTER_FILE);

  const isSuccess = paymentStatus === PAYMENT_STATUS.SUCCESS;
  const isPending =
    paymentStatus === PAYMENT_STATUS.PENDING ||
    paymentStatus === PAYMENT_STATUS.IN_PROGRESS;
  const isFailed = paymentStatus === PAYMENT_STATUS.FAILED;

  const renderBadge = () => {
    if (isSuccess) return <PaymentSuccessIcon />;
    if (isPending) return <PaymentPendingIcon />;
    if (isFailed) return <PaymentFailedIcon />;
    return <PaymentDefaultIcon />;
  };

  const statusClass = isSuccess
    ? style.success
    : isPending
    ? style.pending
    : isFailed
    ? style.failed
    : "";

  const statusLabel = isSuccess
    ? "Paid Successfully"
    : isPending
    ? "Payment Pending"
    : isFailed
    ? "Payment Failure"
    : "";

  return (
    <>
    <div className={`${style.pStatusCard} ${statusClass}`}>
      {isSuccess && (
        <>
          <div className={`${style.pStatusBgSvg} d-none d-md-block`}>
            <PaymentSuccessBg />
          </div>
          <div className={`${style.pStatusBgSvg} ${style.pStatusBgSvgMobile} d-md-none`}>
            <PaymentSuccessBgMobile />
          </div>
        </>
      )}
      {isFailed && (
        <>
          <div className={`${style.pStatusBgSvg} d-none d-md-block`}>
            <PaymentFailedBg />
          </div>
          <div className={`${style.pStatusBgSvg} ${style.pStatusBgSvgMobile} d-md-none`}>
            <PaymentFailedBgMobile />
          </div>
        </>
      )}
      {isPending && (
        <div className={`${style.pStatusBgSvg} ${style.pStatusBgSvgMobile} d-md-none`}>
          <PaymentPendingBgMobile />
        </div>
      )}
      <div className={style.pStatusRow}>
        {/* ── Left section ── */}
        <div className={style.pStatusLeft}>
          {/* Star badge */}
          <div className={style.pStatusBadge}>{renderBadge()}</div>

          {/* Greeting */}
          <p className={style.pStatusGreeting}>
            {`Hello, ${currentClientName || clientName || currentClient?.name}. `}
            {isSuccess && (
              <>
                You Have Successfully Paid For Order{" "}
                <span className={style.pStatusOrderId}>{orderID}</span>.
              </>
            )}
            {isPending && (
              <>
                Your Order{" "}
                <span className={style.pStatusOrderId}>{orderID}</span> Has Not
                Been Processed Yet.
              </>
            )}
            {isFailed && (
              <>
                Your Payment For Order{" "}
                <span className={style.pStatusOrderId}>{orderID}</span> Has
                Failed.
              </>
            )}
          </p>

          {/* Policy grid */}
          <div className={style.pStatusGrid}>
            <div className={style.pStatusGridItem}>
              <span className={style.pStatusGridLabel}>Policy Start Date</span>
              <h4 className={style.pStatusGridValue}>{policyStartDate}</h4>
            </div>
            <div className={style.pStatusGridItem}>
              <span className={style.pStatusGridLabel}>Policy End Date</span>
              <h4 className={style.pStatusGridValue}>{policyEndDate}</h4>
            </div>
            {totalAmount && currentProductId == 7 && (
              <div className={style.pStatusGridItem}>
                <span className={style.pStatusGridLabel}>Policy Premium</span>
                <h4 className={style.pStatusGridValue}>₹{totalAmount}</h4>
              </div>
            )}
            {limitOfLiability && (
              <div className={style.pStatusGridItem}>
                <span className={style.pStatusGridLabel}>
                  Limit of Liability
                </span>
                <h4 className={style.pStatusGridValue}>₹{limitOfLiability}</h4>
              </div>
            )}
            {policyDetails?.policy_period_in_months && (
              <div className={style.pStatusGridItem}>
                <span className={style.pStatusGridLabel}>Coverage Period</span>
                <h4 className={style.pStatusGridValue}>
                  {policyDetails.policy_period_in_months}
                </h4>
              </div>
            )}
          </div>

          {/* CTAs — single row (desktop only; mobile uses sticky footer) */}
          {isSuccess && (policyDetails?.riskLetter || !policyDetails?.policyCopy || policyDetails?.policyCopy) && (
            <div className={`${style.pStatusCtasRow} d-none d-md-flex`}>
              {policyDetails?.riskLetter && (
                <ButtonItem
                  title="Download Risk Held Letter"
                  size="medium"
                  variante="active"
                  rightIcon={<DownloadIcon />}
                  onClick={() => handleDownload({ isPolicyCopy: false })}
                />
              )}
              {signHref && (
                <Link href={signHref}>
                  <ButtonItem
                    title="Sign Now"
                    size="medium"
                    variante="secondary"
                    rightIcon={<ArrowRightIcon />}
                  />
                </Link>
              )}
              {policyDetails?.policyCopy && (
                <ButtonItem
                  title="Download Policy"
                  size="medium"
                  rightIcon={<DocumentIcon />}
                  onClick={() => handleDownload({ isPolicyCopy: true })}
                />
              )}
            </div>
          )}
        </div>

        {/* ── Vertical divider ── */}
        <div className={style.pStatusDivider}></div>

        {/* ── Right section ── */}
        <div className={style.pStatusRight}>
          {/* Product */}
          <div className={style.pStatusProduct}>
            <div>
              <span className={style.pStatusProductLabel}>
                Policy Purchased
              </span>
              <h3 className={style.pStatusProductName}>{nameOfProduct}</h3>
            </div>
            {imageOfProduct && (
              <i>
                <Image
                  src={imageOfProduct}
                  width={80}
                  height={80}
                  alt={nameOfProduct}
                />
              </i>
            )}
          </div>

          {/* Amount */}
          <div className={style.pStatusPayment}>
            <h2 className={style.pStatusAmount}>₹{totalAmount}</h2>
            <p className={style.pStatusDate}>
              {statusLabel} On {dateOfPayment}
            </p>
          </div>

          {/* Divider */}
          <hr className={style.pStatusHRule} />

          {/* Insurer */}
          <div className={style.pStatusInsurer}>
            <span className={style.pStatusInsurerLabel}>
              Insurance Company
            </span>
            <h3 className={style.pStatusInsurerName}>{nameOfInsurer}</h3>
            {imageOfInsurer && (
              <i>
                <Image
                  src={imageOfInsurer}
                  width={110}
                  height={40}
                  alt={nameOfInsurer}
                />
              </i>
            )}
          </div>
        </div>
      </div>
    </div>

    {/* Mobile sticky footer CTA bar */}
    {isSuccess && (policyDetails?.riskLetter || !policyDetails?.policyCopy || policyDetails?.policyCopy) && (
      <div className={`${style.mobileStickyFooter} d-md-none`}>
        {policyDetails?.riskLetter && (
          <button
            type="button"
            className={style.mobileStickyBtn}
            onClick={() => handleDownload({ isPolicyCopy: false })}
          >
            RHL
            <DownloadIcon />
          </button>
        )}
        {signHref && (
          <Link
            href={signHref}
            className={style.mobileStickyBtn}
          >
            Sign Now
            <ArrowRightIcon />
          </Link>
        )}
        {policyDetails?.policyCopy && (
          <button
            type="button"
            className={style.mobileStickyBtn}
            onClick={() => handleDownload({ isPolicyCopy: true })}
          >
            Download Policy
            <DocumentIcon />
          </button>
        )}
      </div>
    )}
    </>
  );
}
