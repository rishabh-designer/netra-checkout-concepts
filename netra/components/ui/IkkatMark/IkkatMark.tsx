import { cn } from "@netra/lib/utils";
import styles from "./IkkatMark.module.css";

export interface IkkatMarkProps {
  /** 1 = outlined diamond, 2 = ornate cluster, 3 = solid bead (used by the divider). */
  pattern?: 1 | 2 | 3;
  /** Any CSS colour; defaults to the brand primary colour. */
  color?: string;
  /** Width in px; height follows the 2:1 aspect ratio. */
  width?: number;
  className?: string;
}

/** A single woven-diamond mark. The shape is an SVG mask; the colour comes from CSS. */
export function IkkatMark({ pattern = 1, color, width, className }: IkkatMarkProps) {
  return (
    <span
      aria-hidden
      data-pattern={pattern}
      className={cn(styles.mark, className)}
      style={
        {
          ...(color ? { "--ikkat-color": color } : {}),
          ...(width ? { width: `${width}px` } : {}),
        } as React.CSSProperties
      }
    />
  );
}
