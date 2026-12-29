import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";

import FloatInput from "@/component/v3/FormElements/FloatInput";
import InputCheckboxIcon from "@/component/v4/Icons/InputCheckboxIcon";

import style from "./style.module.css";

export default function FireInput({
  title,
  description,
  image,
  customClass = "mb-4",
  label,
  id,
  name,
  type,
  value,
  placeholder,
  required,
  onChange,
  errors,
  disabled,
  isInvalid,
  prefix = "₹",
  tooltip,
  showNumberInWords,
  validationType,
  defaultVisible = false,
}) {
  const [isVisible, setIsVisible] = useState(defaultVisible || !!value);
  const [height, setHeight] = useState(0);
  const contentRef = useRef(null);

  const handleToggle = () => {
    setIsVisible((prev) => !prev);
    if (isVisible) {
      onChange({ target: { value: "" } });
    }
  };

  useEffect(() => {
    if (contentRef.current) {
      setHeight(isVisible ? contentRef.current.scrollHeight : 0);
    }
  }, [isVisible, value]);

  return (
    <div
      className={`${style.fireInputCol} ${
        isVisible ? style.active : null
      } ${customClass}`}
    >
      <div className={style.fireInputInfo} onClick={handleToggle}>
        <div className={style.fireInputTtl}>
          <h5 className="font16-m text-secondary">
            <i>
              <InputCheckboxIcon />
            </i>
            {title}
          </h5>
          <p className="font12-m text-black-regular">{description}</p>
        </div>
        {image && (
          <div className={style.fireInputImg}>
            <Image src={image} width={175} height={175} alt={title} />
          </div>
        )}
      </div>

      <div
        className={style.fireInputWrapper}
        style={{
          height: `${height}px`,
          transition: "height 0.3s ease",
          overflow: "hidden",
        }}
      >
        <div className={style.fireInput} ref={contentRef}>
          <FloatInput
            id={id}
            label={label}
            name={name}
            type={type}
            value={value}
            placeholder={placeholder}
            required={required}
            onChange={onChange}
            disabled={disabled}
            errors={errors}
            isInvalid={isInvalid}
            isAlwaysFloat={true}
            prefix={prefix}
            tooltip={tooltip}
            validationType={validationType}
            showNumberInWords={showNumberInWords}
          />
        </div>
      </div>
    </div>
  );
}
