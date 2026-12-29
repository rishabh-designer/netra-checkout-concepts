import React from "react";
import { useRouter } from "next/router";
import styles from "./IntelligenceCard.module.css";
import ButtonItem from "@/component/v3/Button";
import FloatingIcon from "@/component/v4/Icons/FloatingIcon";

const IntelligenceCard = ({ href = "/bima-salaah", onClick }) => {
  const router = useRouter();

  const handleClick = () => {
    if (onClick) {
      onClick();
      return;
    }

    router.push(href);
  };

  return (
    <div className={styles.intelligenceCard}>
      <h2 className={styles.intelligenceTitle}>
        <span className={`is-serif font56-m ${styles.brand}`}>
          Bima
        </span>
        <br />
        <span className={`is-serif-i font56-m ${styles.subtitle}`}>
          Intelligence
        </span>
        <p className={`font18-m text-secondary ${styles.intelligenceDesc}`}>
          Get tailored insurance recommendations based on your business
        </p>
      </h2>
      <ButtonItem
        title="Try Bima Intelligence"
        rightIcon={<FloatingIcon />}
        size="big"
        isViewAll={true}
        onClick={handleClick}
        className="w-100"
      />
    </div>
  );
};

export default IntelligenceCard;
