import React from "react";

import ButtonItem from "@/component/v3/Button";

import styles from "./ReportCard.module.css";

export default function ReportCard({
  title = "Cyber Risk Report",
  details = [],
  onDownload,
  downloadLoading = false,
}) {
  return (
    <article className={styles.card}>
      <div className={styles.header}>
        <h3 className={styles.title}>{title}</h3>
      </div>

      <div className={styles.divider} aria-hidden="true" />

      <div className={styles.details}>
        {details.map((detail, index) => (
          <div
            key={detail?.id || `report-detail-${index}`}
            className={styles.detail}
          >
            <p className={styles.label}>{detail?.label || "-"}</p>
            <p className={styles.value}>{detail?.value ?? "-"}</p>
          </div>
        ))}
      </div>

      <div className={styles.footer}>
        <ButtonItem
          title="View"
          variante="ghost-violet"
          size="medium"
          leftIcon={<DownloadIcon />}
          onClick={onDownload}
          loading={downloadLoading}
          className={styles.downloadBtn}
        />
      </div>
    </article>
  );
}

const DownloadIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M8 2v7.333M8 9.333 5.333 6.667M8 9.333 10.667 6.667M2.667 11.333v1.334c0 .368.298.666.666.666h9.334c.368 0 .666-.298.666-.666v-1.334"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
