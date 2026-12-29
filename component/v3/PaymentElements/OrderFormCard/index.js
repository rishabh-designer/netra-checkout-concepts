import React from "react";

import style from "./style.module.css";

export default function OrderFormCard(props) {
  const { customClass, children } = props;
  return (
    <>
      <div className={`${style.orderFrmCol} ${customClass}`}>
        {children}
      </div>
    </>
  );
}
