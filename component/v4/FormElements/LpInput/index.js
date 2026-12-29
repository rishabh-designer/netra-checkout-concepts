import React, { useMemo } from "react";
import InputDefaultIcon from "@/component/v4/Icons/InputDefaultIcon";
import InputSucessIcon from "@/component/v4/Icons/InputSucessIcon";
import InputErrorIcon from "@/component/v4/Icons/InputErrorIcon";
import style from "./style.module.css";

export default function LpInput({
  label,
  name,
  type = "text",
  value,
  placeholder,
  required,
  onChange,
  errors,
  maxLength,
  prefix,
  onFocus,
  isValid,
  validationType = "normal",
}) {
  const isValidInput = errors
    ? false
    : (value && validationType === "normal") || isValid;

  const validationState = useMemo(() => {
    if (errors) return "error";
    if (isValidInput) return "success";
    return "default";
  }, [errors, isValidInput]);

  const handleChange = (e) => {
    let val = e.target.value.replace(/^\s+/, "");
    if (type === "number") {
      val = val.replace(/[^0-9]/g, "");
    }
    onChange?.({ target: { name: e.target.name, value: val } });
  };

  return (
    <div className={`${style.field} ${errors ? style.fieldError : ""}`}>
      <div className={style.fieldLabel}>
        <span className={style.labelText}>{label}</span>
        {required && <span className={style.required}>*</span>}
      </div>
      <div className={`${style.fieldWrapper} ${errors ? style.wrapperError : ""}`}>
        {prefix && <span className={style.prefix}>{prefix}</span>}
        <input
          name={name}
          type="text"
          inputMode={type === "number" ? "numeric" : undefined}
          value={value}
          placeholder={placeholder}
          onChange={handleChange}
          maxLength={maxLength}
          onFocus={onFocus}
          className={style.input}
          autoComplete="off"
        />
        <span
          className={`${style.statusIcon} ${
            validationState === "error"
              ? style.iconError
              : validationState === "success"
              ? style.iconSuccess
              : style.iconDefault
          }`}
          aria-hidden="true"
        >
          {validationState === "error" ? (
            <InputErrorIcon />
          ) : validationState === "success" ? (
            <InputSucessIcon />
          ) : (
            <InputDefaultIcon />
          )}
        </span>
      </div>
      {errors && <p className={style.errorText}>* {errors}</p>}
    </div>
  );
}
