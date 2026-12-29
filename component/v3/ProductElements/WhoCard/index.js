import React from "react";
import Image from "next/image";

import style from "./style.module.css";

export default function WhoCard({ imgSrc, title, annualTurnover }) {
  return (
    <>
      <div className={style.whoCol}>
        <div className={style.whoMedia}>
          <i><Image className={style.whoImg} src={imgSrc} width={285} height={221} alt={title} /></i>
          {/* <h4>{title}</h4> */}
        </div>
        <div className={style.whoInfo}>
          <h5>Annual Turnover</h5>
          <p>{annualTurnover}</p>
        </div>
      </div>
    </>
  );
}