import React from "react";

import { ProgressBar } from "react-bootstrap";

import style from "./style.module.css";

export default function Progress({ size, radius, label, variant, align, width, now }) {
  return (
    <>
      <div className={`${style.progressDiv} 
        ${size === "medium" ? style.mediumProgress : ''} 
        ${size === "small" ? style.smallProgress : ''} 
        ${radius === "true" ? '' : style.noRadiusProgress} 
        ${label ? '' : style.noLabel} 
        ${variant === "warning" ? style.warning : ''}
        ${align ? style[align] : ''}`} 
        style={{ width: `${width}px` }}>
          <ProgressBar now={now} />
      </div>
    </>
  );
}
