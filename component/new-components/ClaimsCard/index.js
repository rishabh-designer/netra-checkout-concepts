import React from "react";
import Image from "next/image";

import ButtonItem from "@/component/v3/Button";

import ArrowRight from "@/component/v3/Icons/ArrowRight";

import styles from "./ClaimsCard.module.css";

const ClaimsCard = ({
  title = "Claim",
  extraInfo = "-",
  status = "In Progress",
  icon,
  details = [],
  onAction,
  actionLabel = "Take Action",
  actionDisabled = false,
  actionHide = false,
}) => {
  const detailItems = (details || []).map((item, index) => ({
    id: item?.id || `detail-${index}`,
    label: item?.label || "-",
    value: item?.value || "-",
  }));

  const detailRows = [];
  for (let index = 0; index < detailItems.length; index += 2) {
    detailRows.push(detailItems.slice(index, index + 2));
  }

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
    <div className={styles.claimCard}>
      <div className={styles.claimCardTop}>
        <div className={styles.claimCardHdr}>
          <div className={styles.claimCardIcon}>
            {icon ? (
              <i>
                <Image src={icon} alt={title} width={56} height={56} />
              </i>
            ) : (
              <span className="font20-b text-secondary">BK</span>
            )}
            <div className={`${styles.claimStatusBadge} ${statusClass} font12-m`}>
              <i></i>
              <span>{status}</span>
            </div>
          </div>
          <div className={styles.claimCardTtl}>
            <h3 className="font20-b">{title}</h3>
            <p className="font14-m text-gray-light">{extraInfo}</p>
          </div>
        </div>
        <div className={styles.claimCardBody}>
          {detailRows.map((row, rowIndex) => (
            <div key={`detail-row-${rowIndex}`} className={styles.detailsGrid}>
              {row.map((detail) => (
                <div key={detail.id} className={styles.detailItem}>
                  <p className={`${styles.label} font16-m text-gray-light`}>
                    {detail.label}
                  </p>
                  <p className={`${styles.value} font18-m`}>{detail.value}</p>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className={styles.claimCardFtr}>
       {actionHide ? null : <ButtonItem
          title={actionLabel}
          variante="violet"
          size="medium"
          rightIcon={<ArrowRight />}
          onClick={onAction}
          disabled={actionDisabled}
          className="w-100"
        />}
      </div>
    </div>
  );
};

export default ClaimsCard;
