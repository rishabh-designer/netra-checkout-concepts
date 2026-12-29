import React from "react";

import style from "./style.module.css";

export default function FormHeader({ customClass, children }) {
  return (
    <>
      <div className={`${style.cmmnFrmHdr} ${customClass}`}>
        {children}
      </div>
    </>
  );
}
