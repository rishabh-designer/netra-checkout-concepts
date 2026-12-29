import React from "react";

import style from "./style.module.css";

export default function FormBody({ customClass, children }) {
  return (
    <>
      <div className={`${style.cmmnFrmBdy} ${customClass}`}>
        {children}
      </div>
    </>
  );
}
