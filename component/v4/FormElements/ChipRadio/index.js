import React from "react";

import TooltipItem from "@/component/v4/FormElements/TooltipItem";
import TickerIcon from "@/component/v4/Icons/TickerIcon";

import style from "./style.module.css";

export default function ChipRadio({
    label,
    tooltip,
    name,
    options,
    selectedValue,
    required,
    onChange,
    optionField = "name",
    error,
    helpText,
    disabled = false,
    legacyFloat = false,
}) {
    const isMultiSelect = Array.isArray(selectedValue);

    return (
        <div className={`${style.fieldGroup} ${legacyFloat ? style.legacyFloat : ""}`}>
            {/* Label row */}
            <div className={style.fieldLabel}>
                <span className={style.labelText}>
                    {label}
                    {required && <span className={style.required}> *</span>}
                </span>
                {tooltip && <TooltipItem text={tooltip} />}
            </div>

            {/* Pills row */}
            <div className={style.chipsRow}>
                {options.map((opt) => {
                    const isChecked = isMultiSelect
                        ? selectedValue?.some((val) => String(val) === String(opt.value))
                        : String(selectedValue) === String(opt.value);
                    const id = `${name}-${opt.value}`;
                    return (
                        <div
                            className={`${style.chip} ${isChecked ? style.chipActive : ""} ${disabled ? style.chipDisabled : ""}`}
                            key={opt.value}
                        >
                            <input
                                type={isMultiSelect ? "checkbox" : "radio"}
                                name={name}
                                id={id}
                                value={opt.value}
                                checked={isChecked}
                                onChange={() => !disabled && onChange(opt)}
                                disabled={disabled}
                            />
                            <label htmlFor={id}>
                                <span className={style.chipIcon}>
                                    {isChecked && <TickerIcon />}
                                </span>
                                <span className={style.chipLabel}>{opt[optionField]}</span>
                            </label>
                        </div>
                    );
                })}
            </div>

            {/* Help / error text */}
            {error ? (
                <div id={`error-${name}`} className={style.errorText}>* {error}</div>
            ) : helpText ? (
                <div className={style.helpText}>{helpText}</div>
            ) : null}
        </div>
    );
}
