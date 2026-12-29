import React from "react";
import IconDownload from "@/component/BIDashboard/Icons/IconDownload";
import EditIcon from "@/component/v3/Icons/EditIcon";
import cardStyles from "./PolicyDetailsCards.module.css";
import styles from "./PolicyDetailsCards.module.css";
import DownloadIcon from "@/component/v3/Icons/DownloadIcon";
import ArrowRightIcon from "@/component/v4/Icons/ArrowRightIcon";

const DocumentVaultCard = ({
  items = [],
  onViewAll,
  showTitle = true,
  showFooter = true,
  isScroll = false,
}) => {
  const shouldShowCard = showTitle || showFooter;
  return (
    <section className={shouldShowCard ? styles.documentVaultCard : undefined}>
      {showTitle ? (
        <div className={cardStyles.actionsTitle}>
          <h3 className="font20-b">Document Vault</h3>
          <p className="font12-m text-gray-light">
            All documents related to this policy
          </p>
        </div>
      ) : null}
      <div
        className={`${styles.documentVaultList} ${isScroll && styles.documentVaultListScroll}`}
      >
        {items.map((item) => (
          <div
            key={item.id || item.name}
            className={`${styles.documentVaultItem} ${
              item._isPendingAction ? styles.documentVaultItemPending : ""
            }`}
          >
            <div className={styles.documentVaultInfo}>
              <div className={styles.documentVaultNameRow}>
                <span className={`${styles.documentVaultName} font16-m`}>
                  {item.name}
                </span>
                {item.status ? (
                  <span
                    className={`${styles.documentVaultBadge} ${
                      item.status === "Available"
                        ? styles.documentVaultBadgeAvailable
                        : styles.documentVaultBadgePending
                    } font12-m`}
                  >
                    <i></i>
                    {item.status}
                  </span>
                ) : null}
              </div>
              <span
                className={`${styles.documentVaultDate} font14-m text-gray-light`}
              >
                {item._isPendingAction ? "Action required" : item.date || "-"}
              </span>
            </div>

            <div className={styles.documentVaultActions}>
              {/* Show Sign button if onSign is provided */}
              {item.onSign !== undefined && (
                <button
                  className={`${styles.documentVaultDownload} ${
                    item._isPendingAction ? styles.documentVaultDownloadPending : ""
                  }`}
                  type="button"
                  onClick={item.onSign}
                  disabled={!item.onSign}
                  aria-label={`Sign ${item.name}`}
                  title="Sign Document"
                >
                  {item.signIcon === "arrow" ? <ArrowRightIcon /> : <EditIcon />}
                </button>
              )}

              {/* Show Download button if onSign is provided (dual action mode) */}
              {item.onSign !== undefined && item.onDownload && (
                <button
                  className={styles.documentVaultDownload}
                  type="button"
                  onClick={item.onDownload}
                  aria-label={`Download ${item.name}`}
                  title="Download Document"
                >
                  <IconDownload />
                </button>
              )}

              {/* Original single action mode (when onSign is not provided) */}
              {item.onSign === undefined &&
                (() => {
                  const isAvailable = item.status === "Available";
                  const handleClick = isAvailable
                    ? item.onDownload
                    : item.onPending;
                  const isDisabled = isAvailable
                    ? !item.onDownload
                    : !item.onPending;
                  if (isDisabled) return null;
                  return (
                    <button
                      className={styles.documentVaultDownload}
                      type="button"
                      onClick={handleClick}
                      aria-label={`Download ${item.name}`}
                    >
                      <IconDownload />
                    </button>
                  );
                })()}
            </div>
          </div>
        ))}
      </div>
      {showFooter && onViewAll ? (
        <div className={styles.documentVaultFooter}>
          <button
            className={`font16-b ${styles.documentVaultFooterButton}`}
            type="button"
            onClick={onViewAll}
          >
            <span>View Documents</span>
            <i>
              <ArrowRightIcon />
            </i>
          </button>
        </div>
      ) : null}
    </section>
  );
};

export default DocumentVaultCard;
