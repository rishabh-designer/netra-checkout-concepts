import React, { useEffect, useState } from "react";

import ChipRadio from "../ChipRadio";
import SelectDropdown from "../SelectDropdown";

export default function ChipRadioWithDropDown({
  label,
  tooltip,
  name,
  options,
  value,
  required,
  onChange,
  error,
  ...props
}) {
  const [firstTime, setFirstTime] = useState(true);
  const [showDropDown, setShowDropDown] = useState(
    value
      ? !options
          .filter((item) => item.is_popular)
          .find((item) => item.value === value)
        ? true
        : false
      : false
  );

  useEffect(() => {
    if (value && firstTime) {
      setFirstTime(false);
      setShowDropDown(
        value
          ? !options
              .filter((item) => item.is_popular)
              .find((item) => item.value === value)
            ? true
            : false
          : false
      );
    }
  }),
    [value];

  return (
    <>
      <ChipRadio
        label={label}
        tooltip={tooltip}
        name={name}
        options={[
          ...options.filter((item) => item.is_popular),
          {
            value: "Others",
            name: "Others",
          },
        ]}
        selectedValue={showDropDown ? "Others" : value}
        required={required}
        onChange={(selectedOption) => {
          if (selectedOption.value === "Others") {
            setShowDropDown(true);
            onChange({ value: null, name: null });
          } else {
            setShowDropDown(false);
            onChange(selectedOption);
          }
        }}
        error={error}
      />

      {showDropDown && (
        <SelectDropdown
          {...props}
          label={`Other ${label}`}
          tooltip={tooltip}
          name={name}
          value={value}
          onChange={(selectedValue, selectedOption) => onChange(selectedOption)}
          options={options.filter((item) => !item.is_popular)}
          placeholder="Search by keyword"
          search
          required={required}
          customClass="mb-4"
        />
      )}
    </>
  );
}
