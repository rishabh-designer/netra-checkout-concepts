"use client";

import { InteractiveInput } from "@/components/ui/InteractiveInput";
import { ToggleSwitch } from "@/components/ui/ToggleSwitch";
import { formatINR, inrInWords } from "@/lib/utils";
import type { QuoteModalField } from "@/types/productPage";
import styles from "./AddOnField.module.css";

export interface AddOnFieldProps {
  field: QuoteModalField;
  on: boolean;
  onToggle: (on: boolean) => void;
  value: string;
  onChange: (value: string) => void;
  onEnter?: () => void;
}

/**
 * AddOnField — the DSL "add.on-input" card (Figma 3316:81949): a picture,
 * name and line with a switch; switched on, it opens onto its rupee amount (or, with `options`, a
 * list of limits).
 * Clicking anywhere on the card's head flips it.
 * Usage: <AddOnField field={f} on={on} onToggle={t} value={v} onChange={c} />
 */
export function AddOnField({ field, on, onToggle, value, onChange, onEnter }: AddOnFieldProps) {
  const words = field.amountWords ? inrInWords(value, field.amountWords) : "";
  return (
    <div className={styles.card} data-field={field.key} data-open={on || undefined}>
      <div className={styles.head} onClick={() => onToggle(!on)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={styles.image} src={field.addon?.imageSrc} alt="" width={56} height={56} />
        <div className={styles.text}>
          <p className={styles.title}>{field.label}</p>
          <p className={styles.body}>{field.addon?.body}</p>
        </div>
        {/* The switch handles its own click. */}
        <span onClick={(e) => e.stopPropagation()}>
          <ToggleSwitch checked={on} onChange={onToggle} ariaLabel={field.label} />
        </span>
      </div>
      {on && (
        <InteractiveInput
          label={field.addon?.amountLabel}
          mandatory
          control={field.options ? "select" : "text"}
          options={field.options}
          prefix={field.prefix}
          placeholder={field.placeholder}
          inputMode="numeric"
          maxLength={field.maxLength}
          value={value}
          onChange={(v) => onChange(field.options ? v : formatINR(v))}
          onSubmit={onEnter}
          infoTooltip={field.infoTooltip}
          status={value ? "success" : "empty"}
          helpText={words || undefined}
          clearable={!field.options}
          showHelp
        />
      )}
    </div>
  );
}
