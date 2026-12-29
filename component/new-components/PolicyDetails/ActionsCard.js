import React from "react";
import styles from "./PolicyDetailsCards.module.css";

const ActionsCard = ({ actions }) => {
  return (
    <section className={styles.actionsCard}>
      <div className={styles.actionsTitle}>
        <h3 className="font20-b">Policy Actions</h3>
        <p className="font12-m text-gray-light">Manage your policy and raise requests</p>
      </div>
      <div className={styles.actionButtons}>
        {actions.map((action) => (
          <button
            key={action.label}
            type="button"
            onClick={action.onClick}
            className={`font16-b ${styles.actionButton}`}
          >
            <span className={styles.actionButtonContent}>
              <span>{action.label}</span>
              {action.icon ? (
                <span className={styles.actionButtonIcon}>{action.icon}</span>
              ) : null}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
};

export default ActionsCard;
