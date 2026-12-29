import React from "react";

import { Form } from "react-bootstrap";

import style from "./style.module.css";

export default function SwitchFilterButton(props) {
  const { id, label, value, onChange, variant, disabled, customClassName } =
    props;

  const handleSwitchChange = (e) => {
    onChange(e.target.checked);
  };
  return (
    <>
      <Form.Check
        type="switch"
        id={id}
        label={!label ? "" : label}
        className={`${style.switchFltrBtn} ${variant === 2 && style.switchFltrSmplBtn
          } ${variant === 3 && style.switchFormBtn
          } ${variant === 4 && style.switchInlineBtn
          } ${!label && style.noLabelNew} ${customClassName}`}
        checked={value}
        onChange={handleSwitchChange}
        disabled={disabled}
      />
    </>
  );
}
