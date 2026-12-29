import React from "react";
import { Button } from "react-bootstrap";

import SpinnerLoader from "@/component/v4/FormElements/SpinnerLoader";

import style from "./style.module.css";

export default function ButtonItem(props) {
  const {
    id,
    className,
    title,
    animateText,
    leftIcon,
    rightIcon,
    disabled = false,
    size = "small",
    variante = "primary",
    btnStyle,
    onClick,
    loading,
    gap,
    type = "button",
    isViewAll = false,
    isFontNormal,
  } = props;
  return (
    <Button
      id={id}
      className={`${style.btnCommon} ${size == "big" ? style.btnLarge : null} ${size == "medium" ? style.btnMedium : null} ${size == "normal" ? style.btnNormal : null} ${size == "small" ? style.btnSmall : null} ${size == "extraSmall" ? style.btnExtraSmall : null} ${gap == "large" ? style.btnGapLarge : null} ${variante == "primary" ? style.btnPrimary : null} ${variante == "secondary" ? style.btnSecondary : null} ${variante == "grey" ? style.btnGrey : null} ${variante == "violet" ? style.btnViolet : null} ${variante == "ghost-violet" ? style.btnGhostViolet : null} ${variante == "voilot" ? style.btnVoilot : null} ${variante == "white" ? style.btnWhite : null} ${variante == "active" ? style.btnActive : null} ${variante == "whatsapp" ? style.whatsapp : null} ${variante == "orange" ? style.btnOrange : null} ${variante == "blue" ? style.btnBlue : null} ${variante == "red" ? style.btnError : null} ${variante == "delete" ? style.btnDelete : null} ${isFontNormal ? style.fontNormal : null} ${disabled && style.btnDisabled} ${loading && style.btnLoading} ${isViewAll && style.btnViewAll} ${className} ${rightIcon ? style.btnWithRightIcon : null}`}
      type={type}
      onClick={onClick}
      disabled={loading || disabled}
      style={btnStyle}
    >
      {loading ? (
        <i>
          <SpinnerLoader variant={["orange", "primary", "voilot", "violet"].includes(variante) ? "white" : "dark"} />
        </i>
      ) :
        <>
          {leftIcon && <i className={`${style.iconLeft}`}>{leftIcon}</i>}
          {title}
          {animateText ? (
            <div className={style.animateText}>
              <span data-text={animateText}>{animateText}</span>
              {rightIcon && <i className={`${style.iconRight}`}>{rightIcon}</i>}
            </div>
          ) : (
            <>
              {rightIcon && <i className={`${style.iconRight}`}>{rightIcon}</i>}
            </>
          )}
        </>
      }
    </Button>
  );
}
