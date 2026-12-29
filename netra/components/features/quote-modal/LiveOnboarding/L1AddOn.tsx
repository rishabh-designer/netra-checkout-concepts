"use client";

import { useState } from "react";
import { ADDON_COPY } from "@netra/lib/live/copy";
import { AddOnCard } from "./AddOnCard";
import { L1Text } from "./L1Controls";

/** The props the classic FireInput takes (Fire's Building, Contents and Stock values). */
export interface L1AddOnProps {
  title?: string;
  description?: string;
  image?: string | null;
  label?: string;
  name?: string;
  value?: string | number | null;
  onChange?: (event: { target: { name?: string; value: string } }) => void;
  errors?: string | false;
  tooltip?: string;
  prefix?: string;
  required?: boolean;
  showNumberInWords?: boolean;
  /** Starts switched on (a value the customer must give). */
  defaultVisible?: boolean;
}

/**
 * A value the customer may add, as an add-on card that opens onto its rupee amount. As FireInput,
 * switching off clears it; switched off, its error stays hidden (the form's own "select at least one"
 * message says it).
 */
export function L1AddOn({
  title,
  description,
  image,
  name,
  value,
  onChange,
  errors,
  tooltip,
  prefix = "₹",
  required,
  showNumberInWords,
  defaultVisible = false,
}: L1AddOnProps) {
  const [on, setOn] = useState(defaultVisible || (value != null && String(value) !== ""));
  const toggle = (next: boolean) => {
    setOn(next);
    if (!next) onChange?.({ target: { name, value: "" } });
  };
  return (
    <AddOnCard title={title?.trim() ?? ""} body={description} image={image} on={on} onToggle={toggle}>
      <L1Text
        label={ADDON_COPY.amountLabel}
        tooltip={tooltip}
        type="number"
        value={value}
        onChange={onChange}
        errors={errors}
        prefix={prefix}
        placeholder={ADDON_COPY.placeholder}
        required={required}
        name={name}
        showNumberInWords={showNumberInWords}
      />
    </AddOnCard>
  );
}
