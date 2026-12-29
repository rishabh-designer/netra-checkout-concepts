import React from "react";
import Image from "next/image";

import TooltipItem from "@/component/v4/FormElements/TooltipItem";
import TickerIcon from "@/component/v4/Icons/TickerIcon";

import style from "./style.module.css";

export default function BooleanRadio({
    image,
    label,
    tooltip,
    name,
    options,
    selectedValue,
    required,
    onChange,
    optionField = "value",
    error,
    helpText,
    disabled = false,
    legacyFloat = false,
}) {
    const hasIcon = options.some(opt => opt.image);

    return (
        <div className={`${style.fieldGroup} ${legacyFloat ? style.legacyFloat : ""}`}>
            {image && (
                <div className={style.booleanImg}>
                    <Image src={image} width={80} height={80} alt={label} />
                </div>
            )}

            {/* Label row */}
            <div className={style.fieldLabel}>
                <div className={style.labelRow}>
                    <span className={style.labelText}>{label}</span>
                    {required && <span className={style.required}> *</span>}
                </div>
                {tooltip && (
                    <span className={style.tooltipIcon}>
                        <TooltipItem text={tooltip} />
                    </span>
                )}
            </div>

            {/* Options row */}
            <div className={`${style.optionsRow} ${hasIcon ? style.iconOptionsRow : ""}`}>
                {options.map((opt) => {
                    const isChecked = selectedValue === opt.value;
                    const id = `${name}-${opt.value}`;
                    return (
                        <div
                            className={`${style.card} ${isChecked ? style.cardActive : ""} ${disabled ? style.cardDisabled : ""}`}
                            key={opt.value}
                        >
                            <input
                                type="radio"
                                name={name}
                                id={id}
                                value={opt.value}
                                checked={isChecked}
                                onChange={() => !disabled && onChange(opt)}
                                disabled={disabled}
                            />
                            {opt.image ? (
                                <label htmlFor={id}>
                                    <span>
                                        <Image src={opt.image} width={56} height={56} alt={opt[optionField]} />
                                    </span>
                                    <div className={style.iconCardText}>
                                        <p className={style.cardLabel}>{opt[optionField]}</p>
                                        {opt.description && (
                                            <p className={style.cardDescription}>{opt.description}</p>
                                        )}
                                    </div>
                                    <span className={`${style.cardTicker} ${isChecked ? style.cardTickerActive : ""}`}>
                                        <TickerIcon />
                                    </span>
                                </label>
                            ) : (
                                <label htmlFor={id}>
                                    <span className={style.cardLabel}>{opt[optionField]}</span>
                                    <span className={`${style.cardTicker} ${isChecked ? style.cardTickerActive : ""}`}>
                                        <TickerIcon />
                                    </span>
                                </label>
                            )}
                        </div>
                    );
                })}
            </div>

            {error ? (
                <div id={`error-${name}`} className={style.errorText}>* {error}</div>
            ) : helpText ? (
                <div className={style.helpText}>{helpText}</div>
            ) : null}
        </div>
    );
}
