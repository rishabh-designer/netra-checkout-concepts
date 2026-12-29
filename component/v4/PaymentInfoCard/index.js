import React from "react";
import style from "./style.module.css";

export default function PaymentInfoCard({ customClass = "", title, description, variant, note }) {
  return (
    <div className={`${style.pymntInfoCol} ${variant === "failed" ? style.failed : ""} ${customClass}`}>
      <div>
        <h3 className={`font28-b ${variant === "failed" ? style.failedTitle : "text-secondary"}`}>
          {title}
        </h3>
        {description.map((item, index) => (
          <p key={index} className={`font18-m ${variant === "failed" ? style.failedDesc : "text-black"}`}>
            {item}
          </p>
        ))}
      </div>
      {note && (
        <p className={style.pymntInfoNote}>{note}</p>
      )}
    </div>
  );
}
