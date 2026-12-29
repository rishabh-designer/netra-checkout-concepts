import React from "react";

import style from "./style.module.css";

export default function BadgeTag({ icon, title }) {
  return (
    <>
      <div className={style.badgeTag}>
        <i>{icon}</i>
        <span>{title}</span>
      </div>
    </>
  );
}
