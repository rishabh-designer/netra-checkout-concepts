import React, { useId } from "react";
import style from "./style.module.css";

export default function SwitchButtonFilter({ id, label, value, onChange }) {
  const uid = useId();
  const inputId = id ?? uid;

  return (
    <div className={style.switchWrap}>
      <label htmlFor={inputId} className={style.switchLabel}>
        <input
          id={inputId}
          type="checkbox"
          className={style.switchInput}
          checked={!!value}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span className={style.slider} />
        {label && <span className={style.switchText}>{label}</span>}
      </label>
    </div>
  );
}
