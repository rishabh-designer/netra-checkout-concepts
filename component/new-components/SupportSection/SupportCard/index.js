import React from "react";
import styles from "./SupportCard.module.css";

const SupportCard = ({ title, description, children }) => {
  return (
    <div className={styles.supportCard}>
      <div className={styles.supportCardHdr}>
        <h3 className="font24-b text-secondary">{title}</h3>
        {description && <p className="font16-m text-gray-light">{description}</p>}
      </div>
      <div className={styles.supportCardBody}>
        {children}
      </div>
    </div>
  );
};

export default SupportCard;
