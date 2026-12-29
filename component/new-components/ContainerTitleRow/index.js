import React from "react";

import styles from "./ContainerTitleRow.module.css";

export default function ContainerTitleRow({ title, metrics = [] }) {
  if (!title && (!metrics || metrics.length === 0)) return null;

  return (
    <div className={styles.row}>
      {title ? <h1 className="font28-b text-secondary">{title}</h1> : null}
      {metrics?.length ? (
        <div className={styles.metrics}>
          {metrics.map((item) => (
            <div key={item.label} className={styles.metricCard}>
              <span className={`font14-m text-gray-light ${styles.metricLabel}`}>
                {item.label}
              </span>
              <span className={`font18-b text-secondary ${styles.metricValue}`}>
                {item.value}
              </span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

