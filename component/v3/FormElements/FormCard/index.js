import React from "react";

import style from "./style.module.css";

export default function FormCard({ badge, customClass, children }) {
  return (
    <div
      className={`${style.commonForm} ${badge === true ? style.commonInstntForm : ""} ${customClass}`}
    >
      {children}
    </div>
  );
}
