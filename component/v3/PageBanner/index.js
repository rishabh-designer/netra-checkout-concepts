import React from "react";
import Image from "next/image";

import "swiper/css";

import HeroImageTextSlider from "@/component/v3/HeroBannerElements/HeroImageTextSlider";

import ShieldIcon from "@/component/v3/Icons/ShieldIcon";

import style from "./style.module.css";

export default function PageBanner({ imgSrc, imgMblSrc }) {
  return (
    <>
      <section className={style.mainBannerBlock}>
        <div className={style.bnrImgDiv}>
          <Image
            src={imgSrc}
            width={1440}
            height={405}
            alt="BimaKavach Claim Hero Image"
            fetchPriority="high"
            className={style.bnrImg}
          />
          <Image
            src={imgMblSrc}
            width={390}
            height={255}
            alt="BimaKavach Claim Hero Image"
            fetchPriority="high"
            className={style.bnrMblImg}
          />
        </div>
        <div className={style.bnrTxtSldrDiv}>
          <i>
            <ShieldIcon />
          </i>
          <HeroImageTextSlider />
        </div>
      </section>
    </>
  );
}
