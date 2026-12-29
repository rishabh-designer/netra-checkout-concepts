import React from "react";
import Image from "next/image";
import ButtonItem from "@/component/v3/Button";
import styles from "./style.module.css";

export default function CoverageCard(props) {
  const {
    icon,
    title,
    actionLabel = "Buy Now",
    onAction,
    immediatePurchase = false,
  } = props;

  return (
    <div className={styles.card}>
      <div className={styles.cardBody}>
        <div className={styles.cardBodyLeft}>
          <h3 className={`font20-b ${styles.title}`}>{title}</h3>
          <div className={styles.metaBlock}>
            <span className={styles.metaLabel}>Immediate Purchase</span>
            {immediatePurchase ? (
              <span className={styles.availablePill}>
                Available
                <i className={styles.availableTick}>
                  <CheckIcon />
                </i>
              </span>
            ) : (
              <span className={styles.unavailablePill}>Unavailable</span>
            )}
          </div>
        </div>

        <div className={styles.cardBodyRight}>
          <Image
            src={icon}
            alt={title}
            width={107}
            height={120}
            style={{ objectFit: "contain" }}
          />
        </div>
      </div>

      <div className={styles.cardFooter}>
        <ButtonItem
          title={actionLabel}
          variante="violet"
          size="medium"
          rightIcon={<ArrowIcon />}
          onClick={onAction}
          className={styles.footerButton}
        />
      </div>
    </div>
  );
}

const ArrowIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M5.5 3L10.5 8L5.5 13" stroke="currentColor" strokeWidth="1.64719" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const CheckIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 10 10" fill="none">
    <path d="M2.46469 4.16575L3.68954 2.50853C4.48129 1.43731 4.87716 0.9017 5.2465 1.01489C5.61585 1.12807 5.61585 1.785 5.61585 3.09885V3.22273C5.61585 3.69661 5.61585 3.93354 5.76726 4.08217L5.77527 4.08986C5.92996 4.23535 6.17656 4.23535 6.66977 4.23535C7.55732 4.23535 8.0011 4.23535 8.15108 4.50452C8.15356 4.50898 8.15597 4.51347 8.15832 4.518C8.2999 4.79134 8.04295 5.13899 7.52905 5.83427L6.3042 7.49146C5.51244 8.56269 5.11656 9.0983 4.74721 8.98511C4.37787 8.87192 4.37788 8.21499 4.37789 6.90113L4.3779 6.7773C4.3779 6.30342 4.37791 6.06647 4.22649 5.91785L4.21848 5.91015C4.0638 5.76467 3.81719 5.76467 3.32398 5.76467C2.43643 5.76467 1.99265 5.76467 1.84267 5.49549C1.84019 5.49103 1.83778 5.48654 1.83543 5.48202C1.69385 5.20867 1.9508 4.86103 2.46469 4.16575Z" fill="#00B200"/>
  </svg>
);
