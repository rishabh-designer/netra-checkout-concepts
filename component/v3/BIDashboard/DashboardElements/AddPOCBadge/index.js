import React from "react";

import style from "./style.module.css";

export default function AddPOCBadge(props) {
  const { icon, title} = props;
  return (
    <>
      <div className={style.addPOCBadge}>
        <span><i>{icon}</i> {title}</span>
      </div>
    </>
  );
}
