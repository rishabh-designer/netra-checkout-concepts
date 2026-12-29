import styles from "./icons.module.css";
import { Chevron } from "@netra/components/icons/Chevron";

/** Shared field icons for InteractiveInput, SegmentedField and the quote modal, drawn at 14px. */

/** Field status; drives the suffix icon and accent colors. */
export type FieldStatus =
  | "empty" // default / to-fill — muted grey check
  | "verified" // system-known (modal Name) — purple check, purple ink
  | "success" // exact match / validated — green check
  | "userFilled" // reviewing user-supplied data — purple check, basic ink
  | "fuzzy" // web-guessed — yellow "!"
  | "error" // invalid — red "×"
  | "loading"; // probe in flight — spinner

/** Suffix icon for a field status (`loading` shows the Spinner). */
export function StatusIcon({ status }: { status: FieldStatus }) {
  switch (status) {
    case "fuzzy":
      return <Alert />;
    case "error":
      return <ErrorMark />;
    case "loading":
      return <Spinner />;
    case "empty":
      // --check-ink lets the wrapper darken the check on hover.
      return <FilledCheck color="var(--check-ink, var(--color-input-stroke))" />;
    case "success":
      return <FilledCheck color="var(--color-success)" />;
    // Ink color (purple vs basic) is set by the wrapper, not the icon.
    default:
      return <FilledCheck color="var(--color-brand-primary)" />;
  }
}

export function Spinner() {
  return (
    <span className={styles.spinner} role="status" aria-label="Loading">
      <svg viewBox="0 0 16 16" width="14" height="14" fill="none">
        <circle cx="8" cy="8" r="6.5" stroke="var(--color-input-stroke)" strokeWidth="2" />
        <path
          d="M8 1.5a6.5 6.5 0 0 1 6.5 6.5"
          stroke="var(--color-brand-primary)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

/** Filled roundel with a white tick, in an arbitrary colour. */
export function FilledCheck({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden>
      <circle cx="8" cy="8" r="8" fill={color} />
      <path
        d="m4.8 8.2 2 2 4-4.4"
        stroke="var(--color-label-inverse)"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Outline version of FilledCheck. `tick={false}` draws just the ring (a task waiting on the user). */
export function StrokeCheck({ color, tick = true }: { color: string; tick?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden>
      <circle cx="8" cy="8" r="7.25" stroke={color} strokeWidth="1.5" />
      {tick && <path d="m4.8 8.2 2 2 4-4.4" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
}

/** Yellow "!" for a guessed value that needs checking. */
export function Alert() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden>
      <circle cx="8" cy="8" r="8" fill="var(--color-caution)" />
      <path d="M8 4.2v4.4" stroke="var(--color-label-inverse)" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="8" cy="11.2" r="0.95" fill="var(--color-label-inverse)" />
    </svg>
  );
}

/** Red "×" for an invalid value (or, in another color, a muted "nothing found"). */
export function ErrorMark({ color = "var(--color-error)" }: { color?: string }) {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden>
      <circle cx="8" cy="8" r="8" fill={color} />
      <path
        d="m5.5 5.5 5 5m0-5-5 5"
        stroke="var(--color-label-inverse)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Hollow ring for an unselected option; `--dot-ink` lets a hovered pill darken it. */
export function MutedDot() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden>
      <circle cx="8" cy="8" r="7" stroke="var(--dot-ink, var(--color-input-stroke))" strokeWidth="1.4" />
    </svg>
  );
}

export function Info() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden>
      <circle cx="8" cy="8" r="7" stroke="var(--color-info)" strokeWidth="1.3" />
      <circle cx="8" cy="5" r="0.9" fill="var(--color-info)" />
      <path d="M8 7.5v4" stroke="var(--color-info)" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function Clear() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden>
      <path d="m4.5 4.5 7 7m0-7-7 7" stroke="var(--color-label-basic)" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function ChevronDown({ size = 14, color = "var(--color-label-tertiary)" }: { size?: number; color?: string }) {
  return (
    <Chevron size={size} color={color} />
  );
}

export function SearchIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden>
      <circle cx="7" cy="7" r="5" stroke="var(--color-label-tertiary)" strokeWidth="1.5" />
      <path d="m11 11 3 3" stroke="var(--color-label-tertiary)" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
