import styles from "./IndicatorBadge.module.css";

export interface IndicatorBadgeProps {
  label?: string;
  /** indicator = teal "New" (default); success/info/caution/disabled = quote-rating chips;
   *  secondary = peach, for BimaNetra features. */
  tone?: "indicator" | "secondary" | "success" | "info" | "caution" | "disabled";
  /** md = 14px label (default); sm = 12px label, 2px dot gap. */
  size?: "md" | "sm";
}

/** Small badge: a dot and a label on a tinted chip. */
export function IndicatorBadge({ label = "New", tone = "indicator", size = "md" }: IndicatorBadgeProps) {
  return (
    <span className={styles.badge} data-tone={tone} data-size={size}>
      <span className={styles.dot} />
      <span className={styles.label}>{label}</span>
    </span>
  );
}
