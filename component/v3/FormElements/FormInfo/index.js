import React from "react";

import style from "./style.module.css";

export default function FormInfo(props) {
  const { customClass, children } = props;
  return (
    <>
      <div className={`${style.cmnFrmInfo} ${customClass}`}>
        {children}
      </div>
    </>
  );
}
