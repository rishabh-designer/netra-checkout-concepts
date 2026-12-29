import React from "react";

import EditIcon from "@/component/v4/Icons/EditIcon";
import CheckIcon from "@/component/v4/Icons/CheckIcon";

import style from "./style.module.css";

export default function FormDetailCard({
  customClass = "",
  title,
  isEdit = false,
  onEditClick,
  details = [],
  verified = false,
}) {
  return (
    <div className={`${style.formDtlCol} ${customClass}`}>
      <div className={style.formDtlHdr}>
        <h4 className={style.formDtlTitle}>{title}</h4>
        {isEdit ? (
          <span className={style.formDtlEdit} onClick={onEditClick}>
            Edit
            <i><EditIcon /></i>
          </span>
        ) : verified ? (
          <span className={style.formDtlVerified}>
            <em>Verified</em>
            <i><CheckIcon /></i>
          </span>
        ) : null}
      </div>

      <hr className={style.formDtlDivider} />

      <div className={style.formDtlBdy}>
        {details.filter(Boolean).map((item, index) => (
          <div key={index} className={`${style.formDtlItem} ${item.fullWidth ? style.fullWidth : ""}`}>
            <span className={style.formDtlLabel}>{item.label}</span>
            <p className={style.formDtlValue}>{item.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
