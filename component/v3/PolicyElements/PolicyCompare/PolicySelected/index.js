import React, { useEffect } from "react";
import Image from "next/image";

import CloseIcon from "@/component/v3/Icons/CloseIcon";

import style from "./style.module.css";

export default function PolicySelected(props) {


  const {
    customClass,
    InsurerLogo,
    Width,
    Height,
    InsurerName,
    PolicyName,
    onClick,
  } = props;

  return (
    <div className={`${style.plcySlctd} ${customClass}`}>
      <i>
        <Image
          src={InsurerLogo}
          width={Width}
          height={Height}
          alt={InsurerName}
        />
      </i>
      <span id={`${InsurerName.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-_]/g, "")}-quote-selected-close-btn`} className={`${style.plcySlctdClose}`} onClick={onClick}>
        <CloseIcon />
      </span>
    </div>
  );
}
