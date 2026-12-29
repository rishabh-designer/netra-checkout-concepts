import React from "react";

import style from "./style.module.css";

export default function FilterButton(props) {
  const { title, icon, onClick, customClass, children, customStyle = {} } = props;

  return (
    <>
      <div
        className={`${style.fltrBtn} ${customClass}`}
        onClick={onClick}
        style={customStyle}
      >
        {title}
        {icon == "true" ? <span>{children}</span> : null}
      </div>
    </>
  );
}
