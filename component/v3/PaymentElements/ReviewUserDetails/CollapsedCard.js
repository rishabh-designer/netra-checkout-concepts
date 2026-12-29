import React, { useState } from "react";

import AdminIcon from "@/component/v3/Icons/AdminIcon";
import ArrowDown from "@/component/v3/Icons/ArrowDown";

import style from "./style.module.css";

export default function CollapsedCard({ children, title = "Your Details" }) {
  const [isVisible, setIsVisible] = useState(false);

  const toggleVisibility = () => {
    setIsVisible(!isVisible);
  };

  return (
    <>
      <div
        className={`${style.reviewDtlCard} ${
          isVisible ? style.reviewDtlCollapsedCard : ""
        }`}
      >
        <div className={style.reviewDtlHdr}>
          <div className={style.reviewDtlTtl}>
            <i>
              <AdminIcon />
            </i>
            <h4>{title}</h4>
          </div>
          <span className={style.reviewDtlActionBtn} onClick={toggleVisibility}>
            <ArrowDown />
          </span>
        </div>
        {children}
      </div>
    </>
  );
}
