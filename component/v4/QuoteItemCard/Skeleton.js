import React from "react";
import style from "./style.module.css";

export default function QuoteItemCardSkeleton() {
  return (
    <div className={style.skeletonCard}>
      {/* Top */}
      <div className={style.skeletonTop}>
        <div className={style.skeletonLogoRow}>
          <div className={`${style.skeletonBar} ${style.skeletonLogo}`} />
        </div>
        <div className={style.skeletonHeader}>
          <div className={`${style.skeletonBar} ${style.skeletonName}`} />
          <div className={style.skeletonInfoRow}>
            <div className={style.skeletonHelpCol}>
              <div className={`${style.skeletonBar} ${style.skeletonLabel}`} />
              <div className={`${style.skeletonBar} ${style.skeletonValue}`} />
            </div>
            <div className={`${style.skeletonBar} ${style.skeletonBtn}`} />
          </div>
        </div>
      </div>
      {/* Bottom bar */}
      <div className={style.skeletonFtr}>
        <div className={`${style.skeletonBar} ${style.skeletonFtrBar}`} />
        <div className={`${style.skeletonBar} ${style.skeletonFtrBarR}`} />
      </div>
    </div>
  );
}
