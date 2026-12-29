import React from "react";

import ShieldFillIcon from "@/component/v4/Icons/ShieldFillIcon";

import style from "./style.module.css";

export default function BadgePaperPolicy({ id, customFont, isSmall = false, isAbsolute }) {
  return (
    <>
      <div id={id} className={`${style.badgePaperPolicy} ${isSmall ? style.small : null} ${isAbsolute && style.absolute}`}>
        <i className="text-secondary"><ShieldFillIcon /></i>
        <span className={`${customFont ? customFont : isSmall ? "font12-m" : "font18-m"} text-regular`}>Paperless Policy</span>
      </div>
    </>
  );
}