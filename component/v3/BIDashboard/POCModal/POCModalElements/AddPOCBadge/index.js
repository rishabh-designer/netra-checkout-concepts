import React from "react";

import style from "./style.module.css";

export default function AddPOCBadge(props) {
  const { icon, title, error, bg } = props;
  return (
    <>
      <div className={`${style.addPOCBadge} ${error ? style.addPOCBadgeErrorCol : ""} ${bg === "white" && style.whiteBg}`}>
        <span>
          <i>{icon}</i> {title}
        </span>
      </div>
    </>
  );
}
