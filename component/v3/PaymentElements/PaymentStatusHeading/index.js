import React from "react";

import style from "./style.module.css";

export default function PaymentStatusHeading(props) {
  const { size, titleColor, title, description, customClass } = props;
  return (
    <>
      <div className={`${style.pymntStatusHdng} ${size === "medium" ? style.medium : null} ${customClass}`}>
        <h3 style={titleColor}>{title}</h3>
        {description && <p>{description}</p>}
      </div>
    </>
  );
}
