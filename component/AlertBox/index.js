import React from "react";

import AlertIcon from "@/component/Icons/AlertIcon";
import CheckFillIcon from "@/component/Icons/CheckFill";

import style from './style.module.css'

export default function AlertBox(props) {
  const {customClass, title, description, label, type, checked, onChange } = props;
  return (
    <>
      <div className={`${style.alrtCol} ${checked  ? style.alrtSucessCol : style.alrtWarningCol} ${customClass}`}>
        <h3><i><AlertIcon /></i> {title}</h3>
        <p>{description}</p>
        {type ? (
          <div className={`${style.alrtRadio}`} >
            <input
              id={`i + ${title}`}
              type={type}
              checked={checked}
              onChange={onChange}
              className={`${style.alrtRadioInput}`}
            />
            <label className={`${style.alrtRadioLabel}`} htmlFor={`i + ${title}`}>
              <span>{checked ? <CheckFillIcon /> : ''}</span> {label}
            </label>
          </div>
        ) : null}
      </div>
    </>
  );
}
