import { cn } from "@netra/lib/utils";
import styles from "./IkkatLine.module.css";

export interface IkkatLineProps {
  /** Any CSS color; defaults to the brand primary token. */
  color?: string;
  className?: string;
}

/** Repeating diamond divider line; more diamonds appear as it gets wider. */
export function IkkatLine({ color, className }: IkkatLineProps) {
  return (
    <div
      role="separator"
      aria-hidden
      className={cn(styles.line, className)}
      style={color ? ({ "--ikkat-color": color } as React.CSSProperties) : undefined}
    />
  );
}
