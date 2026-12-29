import React from "react";
import Image from "next/image";

import ArrowRightIcon from "@/component/v4/Icons/ArrowRightIcon";

import cardStyles from "./PolicyDetailsCards.module.css";
import styles from "./PolicyDetails.module.css";

const PolicyExtraInfoCard = ({
  grossPremium,
  policyId,
  sumInsured,
  insurerName,
  effectiveDate,
  expirationDate,
  relationshipManager,
  relationshipManagerImage,
  businessName,
  businessAddress,
  showFooter = true,
  onCTAClick,
}) => {
  return (
    <section className={styles.infoCard}>

      <div className={cardStyles.actionsTitle}>
        <h3 className="font20-b">Business Information</h3>
        <p className="font12-m text-gray-light">
          Your business details linked to this policy
        </p>
      </div>
      <div className={styles.businessInfoCard}>
        <div className={styles.businessInfoItem}>
          <span className="font14-m text-gray-light">Business Name</span>
          <strong className="font18-b">{businessName}</strong>
        </div>
        <div className={styles.businessInfoItem}>
          <span className="font14-m text-gray-light">Business Address</span>
          <strong className="font16-m">{businessAddress}</strong>
        </div>
      </div>

      <div className={styles.cardDivider} />

      <div className={cardStyles.actionsTitle}>
        <h3 className="font20-b">Policy Information</h3>
        <p className="font12-m text-gray-light">
          Important policy details and terms
        </p>
      </div>
      <div className={styles.infoGrid}>
        <div className={styles.infoItem}>
          <span className="font16-m text-gray-light">Gross Premium</span>
          <strong className="font18-m">{grossPremium}</strong>
        </div>
        <div className={styles.infoItem}>
          <span className="font16-m text-gray-light">Policy ID</span>
          <strong className="font18-m">{policyId}</strong>
        </div>
        <div className={styles.infoItem}>
          <span className="font16-m text-gray-light">Sum Insured</span>
          <strong className="font18-m">{sumInsured}</strong>
        </div>
        <div className={styles.infoItem}>
          <span className="font16-m text-gray-light">Insurance Company</span>
          <strong className="font18-m">{insurerName}</strong>
        </div>
        <div className={styles.infoItem}>
          <span className="font16-m text-gray-light">Effective Date</span>
          <strong className="font18-m">{effectiveDate}</strong>
        </div>
        <div className={styles.infoItem}>
          <span className="font16-m text-gray-light">Expiration Date</span>
          <strong className="font18-m">{expirationDate}</strong>
        </div>
      </div>

      {showFooter && onCTAClick ? (
        <div className={cardStyles.policyInfoFooter}>
          <button
            className={`font16-b ${cardStyles.policyInfoFooterButton}`}
            type="button"
            onClick={onCTAClick}
          >
            <span>
              <i>
                <Image
                  src={relationshipManagerImage}
                  width={24}
                  height={24}
                  alt={relationshipManager}
                />
              </i>
              <span >{relationshipManager} is your Assigned Bima Expert</span>
            </span>
            <i>
              <ArrowRightIcon />
            </i>
          </button>
        </div>
      ) : null}
    </section>
  );
};

export default PolicyExtraInfoCard;
