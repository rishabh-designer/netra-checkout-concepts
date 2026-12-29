import React from "react";
import Image from "next/image";
import Link from "next/link";

import ButtonItem from "@/component/v3/Button";

import ArrowLeft from "@/component/v3/Icons/ArrowLeft";

import styles from "./PolicyDetailsCards.module.css";
import DownloadIcon from "@/component/v3/Icons/DownloadIcon";
import RefreshIcon from "@/component/v4/Icons/RefreshIcon";

const HeaderCard = ({
  onBack,
  insurerImage,
  insurerName,
  productImage,
  productName,
  policyNumber,
  description,
  isPendingAction,
  hasPolicyCopy,
  isPolicyCopyRestricted,
  isDownloading,
  onDownload,
  onRenewPolicy,
  onTalkToExpert,
  metrics = [],
}) => {
  const logoSrc = insurerImage || productImage || "";
  const placeholderLabel = String(productName || insurerName || "Policy")
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <section className={styles.headerCard}>
      <div className={`${styles.headerBreadcrumb} font12-b`}>
        <Link href="/dashboard" className="text-gray-light">
          HOME
        </Link>{" "}
        <span className="text-gray-light">/</span>{" "}
        <Link href="/dashboard/policies" className="text-gray-light">
          POLICIES
        </Link>{" "}
        <span className="text-gray-light">/</span>{" "}
        <span className="text-gray-dark">{policyNumber || "-"}</span>
      </div>
      <div className={styles.headerMain}>
        <button className={styles.backButton} type="button" onClick={onBack}>
          <ArrowLeft />
        </button>
        <div className={styles.headerInfo}>
          <div className={styles.headerTtl}>
            <div className={styles.insurerLogo}>
              {logoSrc ? (
                <Image
                  src={logoSrc}
                  alt={productName || "Product"}
                  width={90}
                  height={56}
                />
              ) : (
                <span className={`${styles.insurerLogoPlaceholder} font20-b`}>
                  {placeholderLabel || "P"}
                </span>
              )}
            </div>
            <h2 className="font28-b">
              {productName || "Policy"}
            </h2>
          </div>
          <div className={`${styles.headerText}`}>
            <p
              className={`${styles.policyDescription} font16-m text-secondaryLight`}
            >
              {description}
            </p>
          </div>
        </div>
      </div>
      <div className={styles.headerFooter}>
        <div className={styles.headerActions}>
          {onTalkToExpert ? (
            <ButtonItem
              title="Talk to an Expert"
              variante="white"
              size="small"
              onClick={onTalkToExpert}
              className={`${styles.primaryButton} ${styles.secondaryHeaderButton}`}
            />
          ) : null}

          {hasPolicyCopy ? (
            <>
              <ButtonItem
                title={
                  isDownloading ? "Downloading..." : "Download Policy"
                }
                variante="secondary"
                size="small"
                rightIcon={<DownloadIcon />}
                onClick={onDownload}
                disabled={isDownloading}
                className={styles.primaryButton}
              />

             {onRenewPolicy && (
               <ButtonItem
                title="Renew Now"
                variante="red"
                size="small"
                rightIcon={<RefreshIcon />}
                onClick={onRenewPolicy}
                className={styles.primaryButton}
              />)}
            </>
          ) : isPendingAction ? (
            <div
              className={`font14-m text-red ${styles.note} ${styles.noteWarning}`}
            >
              Your policy is being issued. We will share the policy copy once it’s ready.
            </div>
          ) : isPolicyCopyRestricted ? (
            <div
              className={`font14-m text-secondary ${styles.note} ${styles.noteInfo}`}
            >
              You do not have permission to access this policy copy.
            </div>
          ) : !hasPolicyCopy ? (
            <div
              className={`font14-m text-secondary ${styles.note} ${styles.noteInfo}`}
            >
              Policy copy is not available yet. Please check back later.
            </div>
          ) : null}
        </div>
        {metrics.length ? (
          <div className={styles.metricsRow}>
            <div className={styles.metrics}>
              {metrics.map((item) => (
                <div key={item.label} className={styles.metricCard}>
                  <span className={`${styles.metricLabel} font16-m text-gray-light`}>
                    {item.label}
                  </span>
                  <span className={`${styles.metricValue} font28-m text-black-regular`}>
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
};

export default HeaderCard;
