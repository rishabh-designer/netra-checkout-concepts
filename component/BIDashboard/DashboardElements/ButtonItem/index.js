import React from "react";
import { Button } from "react-bootstrap";

import style from "./style.module.css";

export default function ButtonItem(props) {
  const {
    customClass,
    title,
    type,
    onClick,
    iconPosition,
    children,
    disabled = false,
  } = props;

  return (
    <>
      <Button
        className={`${style.btnCommon} ${style.noRotate} ${customClass}`}
        type={type}
        onClick={onClick}
        disabled={disabled}
      >
        {iconPosition === "left" ? (
          <i className={`${style.iconLeft}`}>{children}</i>
        ) : null}
        {title}
        {iconPosition === "right" ? (
          <i className={`${style.iconRight}`}>{children}</i>
        ) : null}
      </Button>
    </>
  );
}
