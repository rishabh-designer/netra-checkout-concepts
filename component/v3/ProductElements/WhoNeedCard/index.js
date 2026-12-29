import React from "react";

import style from "./style.module.css";

export default function WhoNeedCard({ icon, title, description }) {
  return (
    <>
      <div className={style.whoNeedCol}>
        <i>{icon}</i>
        <h4>{title}</h4>
        <p>{description}</p>
      </div>
    </>
  );
}