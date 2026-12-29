import React from "react";

import style from "./style.module.css";

export default function BackButton({ closeButton, position, icon, title, customClass, onClick }) {
  return (
    <>
      <div className={`${style.backBtn} ${closeButton === true ? style.closeBtn : ''} ${position === 'right' ? style.right : ''} ${customClass}`} onClick={onClick}>
        <i>{icon}</i>
        {title ? <span>{title}</span> : null}
      </div>
    </>
  );
}
