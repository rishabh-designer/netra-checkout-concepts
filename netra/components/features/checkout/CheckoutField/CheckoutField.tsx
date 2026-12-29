"use client";

import { useState } from "react";
import { InteractiveInput, type FieldStatus } from "@netra/components/ui/InteractiveInput";

export interface CheckoutFieldProps {
  label: string;
  value: string;
  onChange?: (value: string) => void;
  mandatory?: boolean;
  /** Shown once the field has been left (a prefilled value counts as left). */
  error?: string | null;
  /** A neutral line under the field when there's no error. */
  note?: string;
  placeholder?: string;
  prefix?: string;
  inputMode?: "text" | "numeric" | "email" | "tel";
  maxLength?: number;
  control?: "text" | "select" | "textarea";
  options?: string[];
  searchable?: boolean;
  locked?: boolean;
  /** Overrides the status (e.g. "loading" while a document is read). */
  status?: FieldStatus;
  tooltip?: string;
  completions?: string[];
}

/** One checkout input at the 18px checkout size; errors wait for blur, then clear live as it's fixed. */
export function CheckoutField({ label, value, onChange, mandatory, error = null, note, placeholder, prefix, inputMode, maxLength, control = "text", options, searchable, locked, status, tooltip, completions }: CheckoutFieldProps) {
  const [touched, setTouched] = useState(value !== "");
  const shown = touched ? error : null;
  return (
    <InteractiveInput
      size="lg"
      label={label}
      ariaLabel={label}
      infoTooltip={tooltip}
      mandatory={mandatory}
      control={control}
      options={options}
      searchable={searchable}
      placeholder={placeholder}
      prefix={prefix}
      inputMode={inputMode}
      maxLength={maxLength}
      value={value}
      onChange={onChange}
      clearable={!locked && control !== "select"}
      locked={locked}
      status={status ?? (locked ? "empty" : shown ? "error" : error ? "empty" : value.trim() ? "success" : "empty")}
      helpText={shown ?? note}
      helpTone={shown ? "error" : "neutral"}
      showHelp
      onFocus={() => !error && setTouched(false)}
      onBlur={() => setTouched(true)}
      completions={completions}
    />
  );
}
