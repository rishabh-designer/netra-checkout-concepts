"use client";

import { cn } from "@/lib/utils";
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
  /** Show the "(i)" affordance in the label row. */
  info?: boolean;
  /** Two options (Yes / No by default); with `wrap`, any number. */
  options?: string[];
  /** A line under each option, index-aligned to `options` (option cards). */
  notes?: string[];
  /** Pills size to their text and wrap onto new rows (chips), instead of
   *  two equal columns. */
  wrap?: boolean;
  value: string;
  onChange?: (value: string) => void;
  /** fuzzy → yellow selection with a "!"; loading → spinner replaces the tick. */
  status?: FieldStatus;
  helpText?: string;
  helpTone?: HelpTone;
  showHelp?: boolean;
  name?: string;
}

/**
 * SegmentedField — the Peetal DSL binary (Yes/No) field: a label row (+ red
 * mandatory mark, optional "(i)"), two rounded-rect option pills each carrying
 * a status roundel, and a reserved help row. Hovering an unselected pill gives
 * a purple outline + hint dot; the selected pill fills purple (green tick) or
 * yellow with a "!" when fuzzy; loading swaps the tick for a spinner.
 * Usage: <SegmentedField label="…" value={v} onChange={setV} />
 */
export function SegmentedField({
  label,
  mandatory,
  showLabel = !!label,
  info = false,
  options = ["Yes", "No"],
  notes,
  wrap = false,
  value,
  onChange,
  status = "empty",
  helpText,
  helpTone = "neutral",
  showHelp = false,
  name,
}: SegmentedFieldProps) {
  const loading = status === "loading";

  return (
    <div className={styles.field}>
      {showLabel && (
        <div className={styles.labelRow}>
          <span className={styles.label}>
            {label}
            {mandatory && <span className={styles.req}>*</span>}
          </span>
          {info && <Info />}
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
              name={name}
              className={cn(styles.opt, selected && styles.optOn, notes && styles.optCard)}
              data-status={selected ? status : undefined}
              onClick={() => onChange?.(opt)}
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
