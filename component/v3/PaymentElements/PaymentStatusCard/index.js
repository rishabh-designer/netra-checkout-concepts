import React, { useContext } from "react";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import { Skeleton } from "@mui/material";
import { Row, Col } from "react-bootstrap";

import PaymentStatusHeading from "@/component/v3/PaymentElements/PaymentStatusHeading";
import PaymentSuccessImage from "@/component/v3/PaymentElements/PaymentSuccessImage";

import SuccessIcon from "@/component/v3/Icons/SuccessIcon";
import PendingIcon from "@/component/v3/Icons/PendingIcon";
import FailedIcon from "@/component/v3/Icons/FailedIcon";
import GenerateIcon from "@/component/v3/Icons/GenerateIcon";
import CopyIcon from "@/component/v3/Icons/CopyIcon";
import DividerNewIcon from "@/component/v3/Icons/DividerNewIcon";
import DownloadIcon from "@/component/v3/Icons/DownloadIcon";
import copy from "copy-to-clipboard";

import StateContext from "@/StateContext";

import style from "./style.module.css";

export default function PaymentStatusCard(props) {
  const {
    customClass,
    status,
    orderID,
    date,
    iconOfInsurer,
    nameOfInsurer,
    iconOfProduct,
    nameOfProduct,
    policyStartDate,
    policyEndDate,
    limitOfLiability,
    totalSumInsured,
    // cover,
    subtotal,
    gst,
    totalAmount,
    insurerPolicyNumber,
    isSmallCard = false,
    animationStatusForWC = false,
    stamp_duty,
  } = props;
  const { currentClient } = useContext(StateContext);
  const [clientName, setClientName] = React.useState("");

  React.useEffect(() => {
    const client = JSON.parse(sessionStorage.getItem("currentClient") || "{}");
    if (client?.name) {
      setClientName(client.name);
    }
  }, []);

  return (
    <>
      {status === "success" && (
        <>
          {animationStatusForWC === false && (
            <div className="mb-4 d-lg-none">
              <PaymentStatusHeading title="An Insurance Quote in 10 Minutes. As Promised." />
            </div>
          )}
        </>
      )}
      {status === "pending" && (
        <div className="mb-4 d-lg-none">
          <PaymentStatusHeading title="Your Payment is being processed Hold tight." />
        </div>
      )}
      {status === "failed" && (
        <div className="mb-4 d-lg-none">
          <PaymentStatusHeading
            title="Your Payment Could Not Be Completed. Here’s What to Do."
            description="It appears that your recent payment attempt was unsuccessful. We apologize for the inconvenience and appreciate your patience. For any questions or concerns, feel free to reach out to our support team."
          />
        </div>
      )}
      {status === "loader" && (
        <div className="mb-4 d-lg-none">
          <Skeleton
            variant="rounded"
            width={500}
            height={24}
            style={{ maxWidth: "100%" }}
            className="mb-2"
          />
          <Skeleton
            variant="rounded"
            width={374}
            height={24}
            style={{ maxWidth: "100%" }}
            className="mb-4"
          />
        </div>
      )}
      <div
        className={`${style.pymntStatusCol} ${
          status === "success" && style.pymntSuccessCol
        } ${status === "pending" && style.pymntPendingCol} ${
          status === "failed" && style.pymntFailedCol
        } ${
          status === "success" && isSmallCard === true && style.pymntBlueCol
        } ${customClass}`}
      >
        <div className={style.pymntStatusHdr}>
          {status === "loader" ? (
            <>
              <Row className="justify-content-end mb-4">
                <Col xs="auto">
                  <Skeleton variant="circular" width={80} height={80} />
                </Col>
              </Row>
              <Skeleton
                variant="rounded"
                width={424}
                height={18}
                style={{ maxWidth: "100%" }}
                className="mb-2"
              />
              <Skeleton
                variant="rounded"
                width={340}
                height={18}
                style={{ maxWidth: "100%" }}
                className="mb-4"
              />
              <Skeleton
                variant="rounded"
                width={143}
                height={34}
                style={{ maxWidth: "100%" }}
                className="mb-2"
              />
              <Skeleton
                variant="rounded"
                width={277}
                height={16}
                style={{ maxWidth: "100%" }}
                className="mb-2"
              />
              <Row className="g-3 align-items-end justify-content-between mb-3">
                <Col>
                  <Skeleton variant="circular" width={32} height={32} />
                  <Skeleton
                    variant="rounded"
                    width={177}
                    height={18}
                    style={{ maxWidth: "100%" }}
                    className="mt-2"
                  />
                </Col>
                <Col xs="auto">
                  <Skeleton
                    variant="rounded"
                    width={105}
                    height={40}
                    style={{ maxWidth: "100%" }}
                  />
                </Col>
              </Row>
            </>
          ) : (
            <>
              <div className={style.pymntStatusTtl}>
                <i>
                  {status === "success" ? (
                    <>
                      {isSmallCard === true ? (
                        <GenerateIcon />
                      ) : (
                        <SuccessIcon />
                      )}
                    </>
                  ) : null}
                  {status === "pending" && <PendingIcon />}
                  {status === "failed" && <FailedIcon />}
                </i>
                <p>
                  Hi <span>{clientName || currentClient?.name}</span>.&nbsp;
                  {status === "success" && (
                    <>
                      We have received your payment for {nameOfProduct}. Your
                      order number is <span>#{orderID}</span>.
                    </>
                  )}
                  {status === "pending" &&
                    ` Your order #${orderID} has not been processed yet.`}
                  {status === "failed" &&
                    ` Your order #${orderID} could not be processed.`}
                </p>
              </div>
              <div className={style.pymntStatusAmnt}>
                <h3>₹ {totalAmount}</h3>
                <p>
                  {status === "success" && (
                    <>
                      Paid successfully on <span>{date}</span>
                    </>
                  )}
                  {status === "pending" && (
                    <>
                      Payment pending on <span>{date}</span>
                    </>
                  )}
                  {status === "failed" && (
                    <>
                      Payment Failure on <span>{date}</span>
                    </>
                  )}
                </p>
              </div>
              {/* <div className={style.pymntStatusRcpt}>
                <span>Transaction Id</span>
                <p>
                  {orderID}
                  <i onClick={() => copy(orderID)}>
                    <CopyIcon />
                  </i>
                </p>
              </div> */}
              <div className={style.pymntStatusPrdctInfo}>
                <div className={style.pymntStatusPrdct}>
                  {iconOfProduct && (
                    <i>
                      <Image
                        src={iconOfProduct}
                        width={56}
                        height={56}
                        alt={nameOfProduct}
                      />
                    </i>
                  )}
                  <h4>{nameOfProduct}</h4>
                </div>
                <div className={style.pymntStatusInsr}>
                  <i>
                    <Image
                      src={iconOfInsurer}
                      width={40}
                      height={40}
                      alt={nameOfInsurer}
                    />
                  </i>
                </div>
              </div>
            </>
          )}
        </div>
        <div className={style.pymntStatusDvdr}>
          <DividerNewIcon />
        </div>
        {!isSmallCard && (
          <div className={style.pymntStatusInfo}>
            {status === "loader" ? null : (
              <>
                <div className={style.pymntStatusList}>
                  {status === "failed" ? null : (
                    <ul>
                      {insurerPolicyNumber && (
                        <li>
                          <span>Policy Number</span>
                          <i>{insurerPolicyNumber}</i>
                        </li>
                      )}
                      <li>
                        <span>Policy Start Date</span>
                        <i>{policyStartDate}</i>
                      </li>
                      <li>
                        <span>Policy End Date</span>
                        <i>{policyEndDate}</i>
                      </li>
                    </ul>
                  )}
                  {status === "failed" ? null : (
                    <ul>
                      {limitOfLiability && (
                        <li>
                          <span>Limit of Liability</span>
                          <i>₹ {limitOfLiability}</i>
                        </li>
                      )}
                      {totalSumInsured && (
                        <li>
                          <span>Total Sum Insured</span>
                          <i>₹ {totalSumInsured}</i>
                        </li>
                      )}
                    </ul>
                  )}
                  <ul className={style.totalList}>
                    <li>
                      <span>Subtotal</span>
                      <i>₹ {subtotal}</i>
                    </li>
                    <li>
                      <span>GST(18%)</span>
                      <i>₹ {gst}</i>
                    </li>
                    {stamp_duty && (
                      <li>
                        <span>Stamp Duty</span>
                        <i>₹ {stamp_duty}</i>
                      </li>
                    )}
                    <li className={style.total}>
                      <span>Total Amount</span>
                      <i>₹ {totalAmount}</i>
                    </li>
                  </ul>
                </div>
                {/* <div className={style.pymntStatusDwnldBtn}>
                  <span><i><DownloadIcon /></i> Download Receipt</span>
                </div> */}
              </>
            )}
          </div>
        )}
      </div>
      {status === "success" && (
        <>
          {!isSmallCard && (
            <PaymentSuccessImage customClass="mt-4 d-none d-lg-block" />
          )}
        </>
      )}
    </>
  );
}
