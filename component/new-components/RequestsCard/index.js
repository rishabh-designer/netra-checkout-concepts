import React from "react";
import Image from "next/image";
import ButtonItem from "@/component/v3/Button";
import ArrowRight from "@/component/v3/Icons/ArrowRight";
import styles from "./RequestsCard.module.css";

const RequestsCard = ({
  title = "Request",
  policyNumber = "-",
  status = "In Progress",
  icon,
  requestType = "-",
  requestedOn = "-",
  insurerName = "-",
  insurerIcon,
  onAction,
  actionLabel = "Take Action",
  actionDisabled = false,
}) => {
  const getStatusTone = (currentStatus) => {
    if (currentStatus === "Active") return "statusSettled";
    if (currentStatus === "Expired") return "statusFiled";
    if (currentStatus === "Claim Settled") return "statusSettled";
    if (currentStatus === "Settled") return "statusSettled";
    if (currentStatus === "Approved") return "statusSettled";
    if (currentStatus === "Draft") return "statusDraft";
    if (currentStatus === "Rejected") return "statusRejected";
    if (currentStatus === "Info Required") return "statusFiled";
    if (currentStatus === "Payment Processing") return "statusPaymentProcessing";
    if (currentStatus === "In Progress") return "statusInProgress";
    return "statusFiled";
  };

  const statusClass = styles[getStatusTone(status)] || styles.statusFiled;

  return (
    <>
      <div className={styles.requestCard}>
        <div className={styles.requestCardHdr}>
          <div className={styles.requestCardTtl}>
            {icon ? (
              <i>
                <Image src={icon} alt={title} width={56} height={56} />
              </i>
            ) : (
              <span className="font20-b text-secondary">RQ</span>
            )}
            <div>
              <h3 className="font20-b">{title}</h3>
              <p className="font14-m text-gray-light">{policyNumber}</p>
            </div>
          </div>
          <div className={`${styles.requestStatusBadge} ${statusClass} font12-m`}>
            <i></i>
            <span>{status}</span>
          </div>
        </div>
        <div className={styles.requestCardBody}>
          <div className={styles.detailsGrid}>
            <div className={styles.detailItem}>
              <p className={`${styles.label} font16-m text-gray-light`}>Insurance Partner</p>
              <p className={`${styles.value} font18-m`}>{insurerName}</p>
            </div>
            <div className={styles.detailItem}>
              <p className={`${styles.label} font16-m text-gray-light`}>Filed Date</p>
              <p className={`${styles.value} font18-m`}>{requestedOn}</p>
            </div>
          </div>
        </div>
        <div className={styles.requestCardFtr}>
          {/* <div className={styles.insurerName}>
            <p className="font16-m text-gray-light">Insurance Partner</p>
            <h5 className="font18-m">{insurerName}</h5>
          </div> */}
          <div className={styles.insurerLogo}>
            <i>
              <Image
                src={insurerIcon}
                width={100}
                height={36}
                alt={insurerName}
              />
            </i>
          </div>
          <ButtonItem
            title={actionLabel}
            variante="violet"
            size="medium"
            rightIcon={<ArrowRight />}
            onClick={onAction}
            disabled={actionDisabled}
            className="w-100"
          />
        </div>
      </div>
    </>
  );
};

export default RequestsCard;
