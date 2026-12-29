import React, { useMemo, useState, useEffect } from "react";
import { Form, FloatingLabel } from "react-bootstrap";
import { ToWords } from "to-words";

import TooltipItem from "@/component/v4/FormElements/TooltipItem";
import InputClearIcon from "@/component/v4/Icons/InputClearIcon";
import InputDefaultIcon from "@/component/v4/Icons/InputDefaultIcon";
import InputSucessIcon from "@/component/v4/Icons/InputSucessIcon";
import InputErrorIcon from "@/component/v4/Icons/InputErrorIcon";
import ShieldFillIcon from "@/component/v4/Icons/ShieldFillIcon";

import style from "./style.module.css";

const toWords = new ToWords({
  localeCode: "en-IN",
  converterOptions: {
    currency: false,
    ignoreDecimal: false,
    ignoreZeroCurrency: false,
    doNotAddOnly: true,
  },
});

export default function FloatInput({
  customClass = "mb-4",
  spamTitle,
  label,
  id,
  name,
  type,
  value,
  placeholder,
  required,
  as,
  onChange,
  size,
  errors,
  maxLength,
  disabled,
  isInvalid,
  customStyle,
  isAlwaysFloat = false,
  prefix,
  tooltip,
  shieldIcon = false,
  isValidateIcon = true,
  validationType = "normal",
  isValid,
  onFocus,
  onKeyDown,
  key,
  showNumberInWords = false,
  onClick,
  legacyFloat = false, // pass legacyFloat={true} to use old floating-label design
}) {
  const [isFocused, setIsFocused] = useState(false);
  const [numberInWords, setNumberInWords] = useState("");

  const isValidInput = errors
    ? false
    : (value && validationType === "normal") || isValid;

  const validationState = useMemo(() => {
    if (errors) return "error";
    if (isValidInput) return "success";
    return "default";
  }, [errors, isValidInput]);

  useEffect(() => {
    if (showNumberInWords && type === "number") {
      const parsed = parseInt(value, 10);
      setNumberInWords(!isNaN(parsed) ? toWords.convert(parsed) : "");
    } else {
      setNumberInWords("");
    }
  }, [value, type, showNumberInWords]);

  const handleChange = (e) => {
    let updatedValue = e.target.value.replace(/^\s+/, "");
    if (type === "number") {
      updatedValue = updatedValue.replace(/[+\-eE.]/g, "");
    }
    onChange?.({ target: { name: e.target.name, value: updatedValue } });

    if (showNumberInWords && type === "number") {
      const parsed = parseInt(updatedValue, 10);
      setNumberInWords(!isNaN(parsed) ? toWords.convert(parsed) : "");
    } else {
      setNumberInWords("");
    }
  };

  const handleClear = () => {
    onChange?.({ target: { name, value: "" } });
    if (showNumberInWords) setNumberInWords("");
  };

  const toTitleCase = (str) =>
    str.replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.slice(1));
  const hasLabel = Boolean(label);

  const inputContent = (
    <>
      <Form.Control
        id={id}
        name={name}
        type={type}
        value={value}
        placeholder={placeholder || ""}
        required={required}
        as={as}
        inputMode={type === "number" ? "numeric" : undefined}
        onChange={handleChange}
        onWheel={(e) => e.currentTarget.blur()}
        className={`font18-m text-secondary ${style.floatFormInput} ${
          errors ? style.floatFormInputError : ""
        }`}
        maxLength={maxLength}
        disabled={disabled}
        aria-describedby={name}
        isInvalid={isInvalid}
        style={customStyle}
        onFocus={onFocus}
        onKeyDown={onKeyDown}
        onClick={onClick}
      />

      {prefix && <span className={`font18-m ${style.prefixText}`}>{prefix}</span>}

      <div className={style.inputOptnDiv}>
        {shieldIcon ? (
          <>
            <span className={style.shieldInputIcon}>
              <ShieldFillIcon />
            </span>
            <span className={style.divider}></span>
          </>
        ) : (
          <>
            {value && !disabled ? (
              <>
                <span className={style.clearInputIcon} onClick={handleClear}>
                  <InputClearIcon />
                </span>
                <span className={style.divider}></span>
              </>
            ) : null}
          </>
        )}

        {tooltip && (
          <span className={style.tltipIcon}>
            <TooltipItem text={tooltip} />
          </span>
        )}

        {isValidateIcon && (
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
        )}
      </div>
    </>
  );

  const ValidationIcon = () => (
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
  );

  // ── Old floating-label design ─────────────────────────────────────────────
  if (legacyFloat) {
    return (
      <>
        <Form.Group
          className={`
            ${style.floatFormGroup}
            ${spamTitle ? style.floatSpamFormGroup : ""}
            ${isAlwaysFloat ? style.alwaysFloat : ""}
            ${value && !disabled ? style.clearFormGroup : ""}
            ${isValidateIcon ? style.validateFormGroup : ""}
            ${tooltip ? style.tooltipFormGroup : ""}
            ${prefix ? style.prefixFormGroup : ""}
            ${prefix === "+91" ? style.mobileFormGroup : ""}
            ${prefix === "₹" ? style.rupeeFormGroup : ""}
            ${customClass}
          `}
          key={key}
        >
          <FloatingLabel
            controlId={name}
            className={`${style.floatFormLabel} ${size === "small" ? style.floatFormSmallLabel : ""}`}
            label={<>{label}{required && <span>*</span>}</>}
          >
            <Form.Control
              id={id}
              name={name}
              type={type}
              value={value}
              placeholder={placeholder || ""}
              required={required}
              as={as}
              inputMode={type === "number" ? "numeric" : undefined}
              onChange={handleChange}
              onWheel={(e) => e.currentTarget.blur()}
              className={`font18-m text-secondary ${style.floatFormInput} ${errors ? style.floatFormInputError : ""}`}
              maxLength={maxLength}
              disabled={disabled}
              isInvalid={isInvalid}
              style={customStyle}
              onFocus={onFocus}
              onKeyDown={onKeyDown}
              onClick={onClick}
            />
            {prefix && <span className={`font18-m ${style.prefixTextLegacy}`}>{prefix}</span>}

            <div className={style.inputOptnDiv}>
              {shieldIcon ? (
                <>
                  <span className={style.shieldInputIcon}><ShieldFillIcon /></span>
                  <span className={style.divider}></span>
                </>
              ) : (
                value && !disabled && (
                  <>
                    <span className={style.clearInputIcon} onClick={handleClear}><InputClearIcon /></span>
                    <span className={style.divider}></span>
                  </>
                )
              )}
              {tooltip && <span className={style.tltipIcon}><TooltipItem text={tooltip} /></span>}
              {isValidateIcon && <ValidationIcon />}
            </div>
          </FloatingLabel>

          {spamTitle && (
            <div className={style.floatSpamDiv}>
              <i><ShieldFillIcon /></i>
              <span className="font14-r text-secondary">{spamTitle}</span>
            </div>
          )}
          {errors ? (
            <div id={`error-${name}`} className={`font12-m text-red ${style.infoText}`}>* {errors}</div>
          ) : (
            showNumberInWords && type === "number" && numberInWords && (
              <div className={`font12-m text-gray-light ${style.infoText}`}>{toTitleCase(numberInWords)}</div>
            )
          )}
        </Form.Group>
      </>
    );
  }

  // ── New Figma design (default) ────────────────────────────────────────────
  return (
    <Form.Group className={`${style.fieldGroup} ${customClass}`} key={key}>
      {/* Label row */}
      <div className={style.fieldLabel}>
        <span className={style.labelText}>
          {label}
          {required && <span className={style.required}> *</span>}
        </span>
        {tooltip && (
          <span className={style.tooltipIcon}>
            <TooltipItem text={tooltip} />
          </span>
        )}
      </div>

      {/* Field wrapper — bottom border only */}
      <div
        className={`
          ${style.fieldWrapper}
          ${errors ? style.fieldWrapperError : ""}
          ${isFocused ? style.fieldWrapperFocus : ""}
          ${disabled ? style.fieldWrapperDisabled : ""}
        `}
      >
        {prefix && <span className={style.prefixText}>{prefix}</span>}

        <Form.Control
          id={id}
          name={name}
          type={type}
          value={value}
          placeholder={placeholder || ""}
          required={required}
          as={as}
          inputMode={type === "number" ? "numeric" : undefined}
          onChange={handleChange}
          onWheel={(e) => e.currentTarget.blur()}
          className={style.fieldInput}
          maxLength={maxLength}
          disabled={disabled}
          isInvalid={isInvalid}
          style={customStyle}
          onFocus={(e) => { setIsFocused(true); onFocus?.(e); }}
          onBlur={() => setIsFocused(false)}
          onKeyDown={onKeyDown}
          onClick={onClick}
          autoComplete="off"
        />

        {/* Suffix icons */}
        <div className={style.suffixDiv}>
          {shieldIcon ? (
            <span className={style.shieldInputIcon}><ShieldFillIcon /></span>
          ) : (
            value && !disabled && (
              <span className={style.clearInputIcon} onClick={handleClear}><InputClearIcon /></span>
            )
          )}
          {isValidateIcon && <ValidationIcon />}
        </div>
      </div>

      {spamTitle && (
        <div className={style.spamDiv}>
          <i><ShieldFillIcon /></i>
          <span className="font14-r text-secondary">{spamTitle}</span>
        </div>
      )}

      {errors ? (
        <div id={`error-${name}`} className={`font12-m text-red ${style.infoText}`}>* {errors}</div>
      ) : (
        showNumberInWords && type === "number" && numberInWords && (
          <div className={`font12-m text-gray-light ${style.infoText}`}>{toTitleCase(numberInWords)}</div>
        )
      )}
    </Form.Group>
  );
}
