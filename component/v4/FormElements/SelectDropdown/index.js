import React, { useRef } from "react";

import SelectSearchModule from "react-select-search";
const SelectSearch = SelectSearchModule?.default || SelectSearchModule;
import "react-select-search/style.css";

import { Form } from "react-bootstrap";

import TooltipItem from "@/component/v4/FormElements/TooltipItem";
import InputErrorIcon from "@/component/v4/Icons/InputErrorIcon";
import InputSuccessIcon from "@/component/v4/Icons/InputSucessIcon";
import InputDefaultIcon from "@/component/v4/Icons/InputDefaultIcon";
import InputFilterIcon from "@/component/v4/Icons/InputFilterIcon";
import TickerIcon from "@/component/v4/Icons/TickerIcon";

import style from "./style.module.css";

export default function SelectDropdown({
  id,
  name,
  value,
  renderValue,
  onChange,
  search,
  options = [],
  getOptions,
  isAlwaysFloat = false,
  error,
  placeholder,
  label = "Select Here",
  required = false,
  debounce = 500,
  ref = null,
  tooltip,
  customClass,
  disabled = false,
  icon,
  businessIcon,
  isFilter = false,
  hideLabel = false,
  legacyFloat = false, // pass legacyFloat={true} to use old floating-label design
}) {
  const selectedValue =
    value && typeof value === "object"
      ? value?.value
        ? value?.value
        : value?.name
      : value;

  const isInvalid = error && !selectedValue;
  const valid =
    name === "POCCompany"
      ? !!selectedValue
      : options.length &&
        options.find(
          (item) => item?.value == selectedValue || item?.name == selectedValue,
        );

  // ── Old floating-label design ─────────────────────────────────────────────
  if (legacyFloat) {
    return (
      <Form.Group
        className={`selectDropDiv selectValidateDiv ${valid ? "selectedDropDiv" : ""} ${tooltip ? "selectTooltipDiv" : ""} ${isAlwaysFloat ? "selectFloatDiv" : ""} ${search ? "searchDropDiv" : ""} ${isFilter ? "filterDropdown" : ""} ${isInvalid ? "is-invalid" : ""} ${customClass}`}
      >
        <SelectSearch
          id={id}
          ref={ref}
          options={options}
          name={name}
          placeholder={placeholder}
          onChange={onChange}
          search={search}
          getOptions={getOptions}
          debounce={debounce}
          value={selectedValue}
          renderValue={renderValue}
          required={required}
          disabled={disabled}
        />
        <label className="font14-b">
          {label}
          {required && <span>*</span>}
        </label>

        {icon && <i>{icon}</i>}

        <div className="selectActionDiv">
          {tooltip && <TooltipItem text={tooltip} />}
          {isFilter ? (
            <span className="selectFilterIcon">
              <InputFilterIcon />
            </span>
          ) : (
            <span className="selectStatusIcon">
              {isInvalid ? (
                <InputErrorIcon />
              ) : valid ? (
                <InputSuccessIcon />
              ) : (
                <InputDefaultIcon />
              )}
            </span>
          )}
        </div>

        {error && (
          <div
            id={`error-${name}`}
            className={`font12-m text-red ${style.errorText}`}
          >
            * {error}
          </div>
        )}
      </Form.Group>
    );
  }

  const renderOption = (props, option, snapshot) => (
    <button
      {...props}
      type="button"
      className={`${props.className} ${style.optionRow}`}
    >
      <span className={style.optionLabel}>{option.name}</span>
      <span
        className={
          snapshot.selected
            ? style.optionTickerSelected
            : style.optionTickerDefault
        }
      >
        <TickerIcon />
      </span>
    </button>
  );

  const ChevronDownIcon = () => (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M3 4.5L6 7.5L9 4.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  // Sort / filter glyph — Figma node 5151-89495
  const SortIcon = () => (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M14 3.5C14 3.775 13.775 4 13.5 4H2.5C2.225 4 2 3.775 2 3.5C2 3.225 2.225 3 2.5 3H13.5C13.775 3 14 3.225 14 3.5ZM5.5 12H2.5C2.225 12 2 12.225 2 12.5C2 12.775 2.225 13 2.5 13H5.5C5.775 13 6 12.775 6 12.5C6 12.225 5.775 12 5.5 12ZM9.5 7.5H2.5C2.225 7.5 2 7.725 2 8C2 8.275 2.225 8.5 2.5 8.5H9.5C9.775 8.5 10 8.275 10 8C10 7.725 9.775 7.5 9.5 7.5Z"
        fill="currentColor"
      />
    </svg>
  );

  const filterWrapperRef = useRef(null);

  const handleFilterWrapperClick = (event) => {
    if (!isFilter || disabled) return;
    const input = filterWrapperRef.current?.querySelector(
      ".select-search-input",
    );
    if (!input || event.target === input) return;
    input.focus();
    input.click();
  };

  // ── New Figma design (default) — node 645-47695 ───────────────────────────
  return (
    <Form.Group
      className={`${style.fieldGroup} ${isFilter ? style.fieldGroupFilter : ""} ${customClass || ""}`}
    >
      {/* Label row — hidden in filter variant (node 5151-87106) */}
      {!isFilter && (
        <div className={style.fieldLabel}>
         {hideLabel ? null : (
            <span className={style.labelText}>
              {label}
              {required && <span className={style.required}> *</span>}
            </span>
          )}
          {tooltip && (
            <span className={style.tooltipIcon}>
              <TooltipItem text={tooltip} />
            </span>
          )}
        </div>
      )}

      {/* Field wrapper — bottom border only */}
      <div
        ref={filterWrapperRef}
        onClick={handleFilterWrapperClick}
        className={`
          ${style.fieldWrapper}
          ${isFilter ? style.fieldWrapperFilter : ""}
          ${isInvalid ? style.fieldWrapperError : ""}
          ${valid ? style.fieldWrapperValid : ""}
          ${disabled ? style.fieldWrapperDisabled : ""}
          ${search ? style.hasSearch : ""}
        `}
      >
        {hideLabel ? null : isFilter && <span className={style.filterPrefix}>{label}:</span>}
        <div className={style.selectWrap}>
          <SelectSearch
            id={id}
            ref={ref}
            options={options}
            name={name}
            placeholder={placeholder}
            onChange={onChange}
            search={search}
            getOptions={getOptions}
            debounce={debounce}
            value={selectedValue}
            renderValue={renderValue}
            renderOption={renderOption}
            required={required}
            disabled={disabled}
          />
        </div>

        {/* Suffix icons */}
        <div className={style.suffixDiv}>
          {icon ? (
            <span className={style.icon}>{icon}</span>
          ) : isFilter ? (
            <>
              <span className={style.chevronIcon}>
                <ChevronDownIcon />
              </span>
              <span className={style.suffixDivider} aria-hidden="true" />
              {businessIcon ? (
                <span className={style.sortIcon}>{businessIcon}</span>
              ) : (
                <span className={style.sortIcon}>
                  <SortIcon />
                </span>
              )}
            </>
          ) : (
            <span className={style.statusIcon}>
              {isInvalid ? (
                <InputErrorIcon />
              ) : valid ? (
                <InputSuccessIcon />
              ) : (
                <InputDefaultIcon />
              )}
            </span>
          )}
        </div>
      </div>

      {error && (
        <div
          id={`error-${name}`}
          className={`font12-m text-red ${style.errorText}`}
        >
          * {error}
        </div>
      )}
    </Form.Group>
  );
}
