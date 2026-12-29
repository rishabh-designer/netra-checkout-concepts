import React from "react";
import Image from "next/image";
import styles from "./BimaNetraCard.module.css";
import ButtonItem from "@/component/v3/Button";
import ArrowRightIcon from "@/component/v4/Icons/ArrowRightIcon";

const BimaNetraCard = ({ onClick }) => {
  const handleClick = () => {
    if (onClick) {
      onClick();
      return;
    }
  };

  return (
    <div className={styles.bimaNetraCard}>
      <div className={styles.content}>
        <p className={`font20-m ${styles.tagline}`}>
          Take a Free <span className={styles.badge}>Cyber Risk</span> Assessment
        </p>

        <h2 className={`is-serif-i is-serif-64 ${styles.brand}`}>
          Bima
          <Image
            src="/images/bima-netra/bima-netra-logo.png"
            alt=""
            width={32}
            height={32}
            className={styles.logoMark}
          />
          Netra
        </h2>
      <div className={styles.heroImage}>
        <Image
          src="/images/bima-netra/bima-netra-hero.webp"
          alt="Bima Netra cyber risk report preview"
          fill
          sizes="(max-width: 767px) 100vw, 320px"
          className={styles.heroImg}
        />
      </div>
        <Image
          src="/images/bima-netra/dots-indicator.svg"
          alt="Bima Netra cyber risk report preview"
          width={320}
          height={8}
          sizes="100vw"
          className={styles.heroImgIcon}
        />
        <ButtonItem
          title="Start Now"
          rightIcon={<ArrowRightIcon />}
          size="big"
          isViewAll={true}
          onClick={handleClick}
          className="w-100"
        />
       
      </div>
    </div>
  );
};

export default BimaNetraCard;
