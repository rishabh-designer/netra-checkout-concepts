"use client";

import { cn } from "@netra/lib/utils";
import styles from "./ToggleSwitch.module.css";

export interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  /** Names the switch when there's no visible `label`. */
  ariaLabel?: string;
  id?: string;
  className?: string;
  size?: "md" | "sm";
}

export function ToggleSwitch({ checked, onChange, label, ariaLabel, id, className, size = "md" }: ToggleSwitchProps) {
  return (
    <span className={cn(styles.wrap, className)}>
      {label && <span className={styles.label}>{label}</span>}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label ?? ariaLabel}
        id={id}
        className={styles.track}
        data-size={size}
        data-on={checked || undefined}
        onClick={() => onChange(!checked)}
      >
        <span className={styles.knob} />
      </button>
    </span>
  );
}
