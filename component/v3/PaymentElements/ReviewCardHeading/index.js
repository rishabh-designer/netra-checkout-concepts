import React from "react";

import style from "./style.module.css";

export default function ReviewCardHeading(props) {
  const { customClass, size, border, title, description } = props;
  return (
    <>
      <div className={`${style.reviewCardHdng} ${size === "medium" && style.medium} ${border == true && style.border} ${customClass}`}>
        {title && <h2>{title}</h2>}
        {description && <p>{description}</p>}
      </div>
    </>
  );
}
