import React from "react";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import { Form } from "react-bootstrap";

import radioStyle from "@/assets/css/radioCheckbox.module.css";

export default function RadioIconCard(props) {
  const {
    customClass,
    activeClass,
    icon,
    name,
    label,
    id,
    value,
    checked,
    onChange,
    required,
    children,
  } = props;
  return (
    <>
      <div
        className={`${radioStyle.radioIconCol} ${
          icon ? null : radioStyle.radioNoIconCol
        } ${customClass} ${activeClass}`}
      >
        <span>
          <Image
            src={`https://${NEXT_IMAGE_BASE_URL}/icons/radioCheckIcon.svg`}
            width={16}
            height={11}
            alt="Check Icon"
          />
        </span>
        {children}
        <Form.Check
          type="radio"
          id={name + id}
          name={name}
          label={label}
          value={value}
          checked={checked}
          onClick={onChange}
          required={required === "true"}
          className={`${radioStyle.radioIconCheckox}`}
        />
        {icon ? (
          <i>
            <Image src={icon} width={48} height={48} alt={label} />
          </i>
        ) : null}
      </div>
    </>
  );
}
