import { cn } from "@netra/lib/utils";
import styles from "./TagPill.module.css";

export interface TagPillProps {
  label?: string;
  variant?: "success" | "special" | "secondary";
  /** 12px icon. Omit to show a grey placeholder square. */
  icon?: React.ReactNode;
  onMouseEnter?: React.MouseEventHandler<HTMLDivElement>;
  onMouseLeave?: React.MouseEventHandler<HTMLDivElement>;
  className?: string;
  tooltip?: string;
}

export function TagPill({
  label = "Tag",
  variant = "success",
  icon,
  onMouseEnter,
  onMouseLeave,
  className,
  tooltip,
}: TagPillProps) {
  return (
    <div
      className={cn(styles.pill, styles[variant], className)}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      data-tooltip={tooltip}
    >
      <span className={styles.iconSlot}>{icon ?? <span className={styles.placeholder} />}</span>
      <span className={styles.label}>{label}</span>
    </div>
  );
}
