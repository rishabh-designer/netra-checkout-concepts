import React from "react";

import ArrowRightIcon from "@/component/v4/Icons/ArrowRightIcon";
import DownloadIcon from "@/component/v3/Icons/DownloadIcon";
import CheckFillIcon from "@/pages/dashboard/components/Icons/CheckFillIcon";

import cardStyles from "./PolicyDetailsCards.module.css";
import styles from "./PolicyDetails.module.css";
import NoActivityCard from "../NoActivityCard";
// import styles from "../../PolicyDetails.module.css";

const CoverageDetailsCard = ({
  items = [],
  isLoading = false,
  downloadPolicyWordings,
  downloadLabel = "Download Policy Details",
  isDownloadDisabled = false,
  showFooter = true,
  isScroll = false
}) => {
  const hasItems = items.length > 0;

  return (
    <section className={`${styles.infoCard} ${styles.infoCardTightFooter}`}>
      <div className={cardStyles.actionsTitle}>
        <h3 className="font20-b">Coverage Details</h3>
        <p className="font12-m text-gray-light">See what your policy covers</p>
      </div>
      {isLoading ? (
        <p className={styles.mutedText}>Loading coverage details...</p>
      ) : hasItems ? (
        <>
          <div className={`${styles.coverageList} ${isScroll && styles.coverageListScroll}`}>
            {items.map((item, index) => (
              <div
                key={item.id || item.title || `coverage-${index}`}
                className={styles.coverageItem}
              >
                <i>
                  <CheckFillIcon />
                </i>
                <div>
                  <p className={`font14-b ${styles.coverageTitle}`}>
                    {item.title || "-"}
                  </p>
                  <div
                    className={`font14-m text-gray-light ${styles.coverageDescription}`}
                    dangerouslySetInnerHTML={{
                      __html: item.description || "-",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          {showFooter && downloadLabel && (downloadPolicyWordings || isDownloadDisabled) ? (
            <div className={cardStyles.coverageFooterInline}>
              <button
                className={`font16-b ${cardStyles.coverageFooterButton}`}
                type="button"
                onClick={downloadPolicyWordings}
                disabled={isDownloadDisabled || !downloadPolicyWordings}
              >
                <span><i><DownloadIcon /></i> {downloadLabel}</span>
                <i><ArrowRightIcon /></i>
              </button>
            </div>
          ) : null}
        </>
      ) : (
        <>
          <NoActivityCard
            title="No coverage details available."
          />
        </>
      )}
    </section>
  );
};

export default CoverageDetailsCard;
