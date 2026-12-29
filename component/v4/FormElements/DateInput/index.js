import React from "react";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import "dayjs/locale/en-gb";

import style from "./style.module.css";

const calendarPaperSx = {
  borderRadius: "16px",
  "& .MuiPickersDay-root.Mui-selected": {
    backgroundColor: "var(--secondaryBg, #4100CF)",
    color: "#FFFFFF",
    "&:hover, &:focus": {
      backgroundColor: "var(--secondaryBg, #4100CF)",
    },
  },
  "& .MuiPickersDay-root.MuiPickersDay-today": {
    borderColor: "var(--secondaryBg, #4100CF)",
    color: "var(--secondaryBg, #4100CF)",
  },
  "& .MuiPickersDay-root.MuiPickersDay-today.Mui-selected": {
    color: "#FFFFFF",
  },
  "& .MuiPickersArrowSwitcher-button": {
    border: "1px solid var(--formBorder, rgba(169, 172, 177, 0.6))",
    borderRadius: "8px",
    color: "var(--secondaryBg, #4100CF)",
    width: "32px",
    height: "32px",
    padding: "6px",
    margin: 0,
    "& .MuiSvgIcon-root": {
      fontSize: "18px",
    },
  },
  "& .MuiPickersArrowSwitcher-root": {
    gap: "8px",
  },
  "& .MuiPickersArrowSwitcher-spacer": {
    display: "none",
  },
  "& .MuiPickersMonth-monthButton, & .MuiPickersYear-yearButton": {
    borderRadius: "8px",
  },
  "& .MuiPickersMonth-monthButton.Mui-selected, & .MuiPickersYear-yearButton.Mui-selected": {
    backgroundColor: "var(--secondaryBg, #4100CF)",
    color: "#FFFFFF",
  },
  "& .MuiButton-root": {
    color: "var(--secondaryBg, #4100CF)",
  },
};

function toDayjs(val) {
  if (!val) return null;
  if (val && val.$isDayjsObject) return val;

  const parsedValue = dayjs(val);
  return parsedValue.isValid() ? parsedValue : null;
}

export default function DateInput({
  id,
  name,
  label,
  value,
  onChange,
  required,
  errors,
  maxDate,
  minDate,
  disabled,
  customClass = "mb-4",
  legacyFloat = false,
}) {
  const dayjsValue = toDayjs(value);
  const dayjsMax = maxDate ? toDayjs(maxDate) : undefined;
  const dayjsMin = minDate ? toDayjs(minDate) : undefined;

  return (
    <div className={`${style.fieldGroup} ${legacyFloat ? style.legacyFloat : ""} ${customClass}`}>
      {label && (
        <div className={style.fieldLabel}>
          <span className={style.labelText}>
            {label}
            {required && <span className={style.required}> *</span>}
          </span>
        </div>
      )}
      <div
        className={`${style.pickerWrapper} ${errors ? style.pickerWrapperError : ""} ${disabled ? style.pickerWrapperDisabled : ""}`}
      >
        <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="en-gb">
          <DatePicker
            value={dayjsValue}
            onChange={(val) => onChange?.(val)}
            closeOnSelect
            views={["year", "month", "day"]}
            format="DD/MM/YYYY"
            maxDate={dayjsMax}
            minDate={dayjsMin}
            disabled={disabled}
            slotProps={{
              desktopPaper: {
                sx: calendarPaperSx,
              },
              mobilePaper: {
                sx: calendarPaperSx,
              },
              textField: {
                id,
                name,
                fullWidth: true,
                variant: "standard",
                error: Boolean(errors),
                inputProps: {
                  "aria-label": label,
                },
                InputProps: { disableUnderline: true },
              },
            }}
          />
        </LocalizationProvider>
      </div>
      {errors && <div className={style.errorText}>* {errors}</div>}
    </div>
  );
}
