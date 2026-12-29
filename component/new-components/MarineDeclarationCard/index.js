import React from "react";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import ButtonItem from "@/component/v3/Button";
import ArrowRight from "@/component/v3/Icons/ArrowRight";

import styles from "./MarineDeclarationCard.module.css";

export default function MarineDeclarationCard({ isHorizontal, actionClick }) {
  return (
    <div className={`${styles.mrnDclrtnCard} ${isHorizontal ? styles.mrnDclrtnHrzntlCard : ""}`}>
      <div className={styles.mrnDclrtnMedia}>
        {isHorizontal ? (
          <>
            <Image
              src="/images/v4/dashboard/marine-declaration-port.png"
              fill
              sizes="(max-width: 767px) 100vw, 50vw"
              alt="Marine Declaration"
              className={styles.mrnDclrtnImg}
            />
            <span className={styles.mrnDclrtnFade} aria-hidden="true" />
          </>
        ) : (
          <>
            <Image
              src={`https://${NEXT_IMAGE_BASE_URL}/v4/dashboard/MarineDeclarationImg.webp`}
              width={367}
              height={376}
              alt="Marine Declaration"
              className={styles.mrnDclrtnDsktpImg}
            />
            <Image
              src={`https://${NEXT_IMAGE_BASE_URL}/v4/dashboard/MarineDeclarationSmallImg.webp`}
              width={276}
              height={146}
              alt="Marine Declaration"
              className={styles.mrnDclrtnMblImg}
            />
          </>
        )}
      </div>
      <div className={styles.mrnDclrtnInfo}>
        <div>
          <div className={styles.mrnDclrtnTtl}>
            <span className={`text-white ${isHorizontal ? "font12-m" : "font14-m"}`}>New Feature</span>
            <h3 className="is-serif-i is-serif-28" style={{ color: "#4100CF" }}>Marine Declaration</h3>
          </div>
          <p className={`text-secondaryLight ${isHorizontal ? "font14-m" : "font16-m"}`}>Submit Marine Transit Declarations Automatically. Now Available for Customers.</p>
        </div>
        <div>
          <ButtonItem
            title="Explore Now"
            variante="secondary"
            size="medium"
            rightIcon={<ArrowRight />}
            onClick={actionClick}
          />
        </div>
      </div>
    </div>
  );
};