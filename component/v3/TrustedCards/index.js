import React from "react";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";
import "swiper/css";

import GoogleIcon from "@/component/v3/Icons/GoogleIcon";
import StarIcon from "@/component/v3/Icons/StarIcon";
import StarHalfIcon from "@/component/v3/Icons/StarHalfIcon";

import style from "./style.module.css";

export default function TrustedCards() {
  return (
    <>
      <div className={style.tagCard}>
        <div className={style.bnrTagDiv}>
          <Image
            className={`${style.policyLogoIcon}`}
            src={`https://${NEXT_IMAGE_BASE_URL}/v3/irda.webp`}
            width={28}
            height={35}
            alt={"IRDA"}
          />
          <div>IRDAI CERTIFIED</div>
        </div>
        <div className={`${style.bnrTagDiv}`}>
          <div className={style.ratingTextBox}>
            <GoogleIcon />
            <span>4.9</span>
          </div>
          <div className={style.bnrRatingDiv}>
            <i>
              <StarIcon />
            </i>
            <i>
              <StarIcon />
            </i>
            <i>
              <StarIcon />
            </i>
            <i>
              <StarIcon />
            </i>
            <i>
              <StarHalfIcon />
            </i>
          </div>
        </div>
        <div className={style.trustedBoxBy}>
          <div className={style.trustedBoxOne}>TRUSTED BY</div>
          <div className={style.trustedBoxTwo}>2,500+</div>
          <div className={style.trustedBoxThree}>BUSINESSES</div>
        </div>
      </div>
    </>
  );
}
