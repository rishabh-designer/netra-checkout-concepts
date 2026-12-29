import React from "react";

import style from "./style.module.css";

export default function BadgeInfo({ title }) {
  return (
    <>
      <div className={style.badgeInfo}>
        <i></i>
        <span>{title}</span>
      </div>
    </>
  );
}
