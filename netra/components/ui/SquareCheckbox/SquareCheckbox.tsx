import { cn } from "@netra/lib/utils";
import styles from "./SquareCheckbox.module.css";

/** Only `info` and `secondary` (orange, Gold Quote) are styled so far. */
export type SquareCheckboxTone = "info" | "secondary" | "brand" | "success" | "warning";
export type SquareCheckboxState = "checked" | "indeterminate" | "unchecked";

export interface SquareCheckboxProps {
  /** Defaults to `info`. */
  tone?: SquareCheckboxTone;
  state?: SquareCheckboxState;
  /** Box size in px (default 16). */
  size?: number;
  className?: string;
}

/** Visual-only square checkbox (no input); pair it with a real control. */
export function SquareCheckbox({
  tone = "info",
  state = "checked",
  size = 16,
  className,
}: SquareCheckboxProps) {
  const filled = state !== "unchecked";
  return (
    <span
      aria-hidden
      data-tone={tone}
      className={cn(styles.box, filled && styles.filled, className)}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 16 16" width={size} height={size} fill="none">
        <rect width="16" height="16" rx="4" className={styles.square} />
        <rect x="0.75" y="0.75" width="14.5" height="14.5" rx="3.4" className={styles.ring} />
        {state === "checked" && (
          <path
            d="m4.8 8.2 2 2 4-4.4"
            className={styles.mark}
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {state === "indeterminate" && (
          <path d="M4.5 8h7" className={styles.mark} strokeWidth="1.6" strokeLinecap="round" />
        )}
      </svg>
    </span>
  );
}
