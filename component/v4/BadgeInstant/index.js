import React from "react";

import InstantIcon from "@/component/v4/Icons/InstantIcon";

import style from "./style.module.css";

export default function BadgeInstant({ id, customFont, isSmall = false, isAbsolute, variant }) {
  return (
    <>
      <div id={id} className={`${style.badgeInstant} ${isSmall ? style.small : null} ${isAbsolute && style.absolute} ${variant == 2 && style.badgeGreyInstant}`}>
        <i className={variant == 2 ? "text-green" : "text-white"}><InstantIcon /></i>
        <span className={`${customFont ? customFont : isSmall ? "font12-m" : "font18-m"} ${variant == 2 ? "text-green" : "text-white"}`}>Immediate Purchase</span>
      </div>
    </>
  );
}