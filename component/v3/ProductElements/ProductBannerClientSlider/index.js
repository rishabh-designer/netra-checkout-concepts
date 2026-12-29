import React from "react";
import Image from "next/image";

import { bkInsurers } from "@/staticData/v3/insurers";

import style from "./style.module.css";

export default function ProductBannerClientSlider() {
  return (
    <>
      <div className={style.bnrClntSldr}>
        <div className={style.bnrClntStrip}>
          <div className="marquee reverse speed5">
            <div className="marqueeContent">
              {[...bkInsurers, ...bkInsurers].map((item, idx) => (
                <div key={`insurer-${idx}`} className={style.bnrClntCol}>
                  <Image
                    className={style.clntSldrImg}
                    src={item?.img}
                    width={item?.width}
                    height={item?.height}
                    alt={item?.alt}
                    loading="lazy"
                    fetchPriority="low"
                    quality={70}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
