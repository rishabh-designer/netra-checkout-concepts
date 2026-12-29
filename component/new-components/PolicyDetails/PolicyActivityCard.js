import React from "react";

import cardStyles from "./PolicyDetailsCards.module.css";
import styles from "./PolicyDetailsCards.module.css";
import ArrowRightIcon from "@/component/v4/Icons/ArrowRightIcon";
import CheckFillIcon from "@/pages/dashboard/components/Icons/CheckFillIcon";
import NoActivityCard from "../NoActivityCard";

export default function PolicyActivityCard({
  items = [],
  onViewAll,
  showTitle = true,
  showFooter = true,
  isScroll = false,
}) {
  const hasItems = items.length > 0;
  const shouldShowCard = showTitle || showFooter;
  return (
    <section className={shouldShowCard ? styles.policyActivityCard : undefined}>
      {showTitle ? (
        <div className={cardStyles.actionsTitle}>
          <h3 className="font20-b">Policy Updates</h3>
          <p className="font12-m text-gray-light">Track all updates and actions for this policy</p>
        </div>
      ) : null}
      {hasItems ? (
        <div className={`${styles.policyActivityList} ${isScroll && styles.policyActivityListScroll}`}>
          {items.map((item) => (
            <div key={item.id || item.title} className={`${styles.policyActivityItem} ${item.isPayment && styles.paymentItem}`}>
              {item.isPayment ? (
                <div className={styles.policyActivityInfo}>
                  <div>
                    <i><CheckFillIcon /></i>
                    <div className={styles.policyActivityNameRow}>
                      <h3 className="font14-b">{item.title}</h3>
                    </div>
                    <p className="font14-m text-gray-light">Paid: {item.date}</p>
                  </div>
                  <span className="font20-m text-green">₹{item.amount}</span>
                  <div className={styles.policyActivityArcAIcon}>
                    <PaymentArcIcon />
                  </div>
                </div>
              ) : (
                <div className={styles.policyActivityInfo}>
                  <div>
                    <div className={styles.policyActivityNameRow}>
                      <h3 className="font18-m">{item.title}</h3>
                      {item.status ? (
                        <span className={`${styles.policyActivityBadge} font12-m`}>
                          <i></i>
                          {item.status}
                        </span>
                      ) : null}
                    </div>
                    <p className="font16-m text-gray-light">{item.meta}</p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <NoActivityCard title="No activity found" />
      )}
      {showFooter && onViewAll ? (
        <div className={styles.policyActivityFooter}>
          <button
            className={`font16-b ${styles.policyActivityFooterButton}`}
            type="button"
            onClick={onViewAll}
          >
            <span>View All Activity</span>
            <i><ArrowRightIcon /></i>
          </button>
        </div>
      ) : null}
    </section>
  );
};

const PaymentArcIcon = () => (
  <svg width="111" height="89" viewBox="0 0 111 89" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M0.910156 93.1531C9.98081 41.7055 59.0322 0 110.471 0" stroke="#CDD8F0" stroke-width="1.84708" stroke-miterlimit="10" />
  </svg>
);
