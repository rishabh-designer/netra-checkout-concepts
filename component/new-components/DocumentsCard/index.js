import React from "react";
import styles from "./DocumentsCard.module.css";

export default function DocumentsCard({
  icon,
  title,
  description,
  onViewMore,
}) {
  return (
    <div
      className={styles.docCard}
      onClick={onViewMore}
      role="button"
      tabIndex={0}
    >
      <div className={styles.docTop}>
        <div className={styles.docHeading}>
          <h3>{title}</h3>
        </div>
        <div className={styles.docIcon}>{icon}</div>
      </div>

      <div className={styles.docDivider} aria-hidden="true" />

      <div className={styles.docBottom}>
        {description && <p className={styles.docDesc}>{description}</p>}
        <button
          type="button"
          className={styles.docBtn}
          onClick={(event) => {
            event.stopPropagation();
            onViewMore?.();
          }}
        >
          View Now
          <ArrowRightIcon />
        </button>
      </div>
    </div>
  );
}

const ArrowRightIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M2.667 8h10.666M9 3.667 13.333 8 9 12.333"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
