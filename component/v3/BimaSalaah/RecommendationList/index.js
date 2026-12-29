import React from "react";
import style from "./style.module.css";

export default function RecommendationList({ title, description, children }) {
  return (
    <div className={style.rcmndtnListOuter}>
      <div className={style.rcmndtnListHdr}>
        <h4 className={style.rcmndtnListTitle}>{title}</h4>
        <p className={style.rcmndtnListDesc}>{description}</p>
      </div>
      <div className={style.rcmndtnListCards}>
        {children}
      </div>
    </div>
  );
}
