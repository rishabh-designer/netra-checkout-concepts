"use client";

import type { KeyboardEvent } from "react";
import { cn } from "@netra/lib/utils";
import styles from "./SegmentedField.module.css";
import {
  Alert,
  FilledCheck,
  Info,
  MutedDot,
  Spinner,
  type FieldStatus,
} from "../InteractiveInput/icons";
import type { HelpTone } from "../InteractiveInput";

export interface SegmentedFieldProps {
  label?: string;
  mandatory?: boolean;
  showLabel?: boolean;
  /** Show the "(i)" icon in the label row. */
  info?: boolean;
  /** Tooltip text for the "(i)" icon (shown on hover/focus). */
  infoTooltip?: string;
  /** Two options (Yes / No by default); with `wrap`, any number. */
  options?: string[];
  /** Pills size to their text and wrap onto new rows (chips), instead of two equal columns. */
  wrap?: boolean;
  /** A line under each option (Owner: "I own the property…"), one per option. */
  notes?: string[];
  value: string;
  onChange?: (value: string) => void;
  /** fuzzy: yellow with "!"; loading: spinner instead of the tick. */
  status?: FieldStatus;
  helpText?: string;
  helpTone?: HelpTone;
  showHelp?: boolean;
  name?: string;
}

/** Yes/No field with two option pills, or chips that wrap. */
export function SegmentedField({
  label,
  mandatory,
  showLabel = !!label,
  info = false,
  infoTooltip,
  options = ["Yes", "No"],
  wrap = false,
  notes,
  value,
  onChange,
  status = "empty",
  helpText,
  helpTone = "neutral",
  showHelp = false,
  name,
}: SegmentedFieldProps) {
  const loading = status === "loading";
  // Radio group keys: one tab stop (the picked option, else the first); arrows move and pick.
  const focusIndex = Math.max(0, options.indexOf(value));
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (i + step + options.length) % options.length;
    onChange?.(options[next]);
    (e.currentTarget.parentElement?.children[next] as HTMLElement | undefined)?.focus();
  };

  return (
    <div className={styles.field}>
      {showLabel && (
        <div className={styles.labelRow}>
          <span className={styles.label}>
            {label}
            {mandatory && <span className={styles.req}>*</span>}
          </span>
          {infoTooltip ? (
            <button
              type="button"
              className={styles.infoBtn}
              aria-label={`More information: ${infoTooltip}`}
              data-tooltip={infoTooltip}
              data-tooltip-wrap
              data-tooltip-side="left"
            >
              <Info />
            </button>
          ) : (
            info && <Info />
          )}
        </div>
      )}

      <div className={cn(styles.row, wrap && styles.rowWrap)} role="radiogroup" aria-label={label || undefined}>
        {options.map((opt, i) => {
          const selected = value === opt;
          return (
            <button
              key={opt}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={i === focusIndex ? 0 : -1}
              name={name}
              className={cn(styles.opt, selected && styles.optOn, notes && styles.optCard)}
              data-status={selected ? status : undefined}
              onClick={() => onChange?.(opt)}
              onKeyDown={(e) => onKeyDown(e, i)}
              disabled={loading}
            >
              {notes?.[i] ? (
                <span className={styles.optText}>
                  <span>{opt}</span>
                  <span className={styles.note}>{notes[i]}</span>
                </span>
              ) : (
                <span>{opt}</span>
              )}
              {loading ? <Spinner /> : selected ? status === "fuzzy" ? <Alert /> : <FilledCheck color="var(--color-success)" /> : <MutedDot />}
            </button>
          );
        })}
      </div>

      {showHelp && (
        <div className={styles.help} data-tone={helpText ? helpTone : "neutral"}>
          {helpText && <p className={styles.helpText} data-tooltip-overflow>{helpText}</p>}
        </div>
      )}
    </div>
  );
}
