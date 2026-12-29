import type { InputHTMLAttributes } from "react";
import { cn } from "@netra/lib/utils";
import styles from "./Checkbox.module.css";

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  /** Box size in px. */
  size?: 16 | 12;
}

export function Checkbox({ size = 16, className, ...rest }: CheckboxProps) {
  return <input type="checkbox" className={cn(styles.box, className)} data-size={size} {...rest} />;
}
