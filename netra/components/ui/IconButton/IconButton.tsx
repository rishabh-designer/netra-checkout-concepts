import type { ButtonHTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "@netra/lib/utils";
import styles from "./IconButton.module.css";

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** Accessible name; also shown as the hover tooltip. */
  label: string;
  /** "md" 24px (drawer/modal controls), "sm" 18px (pagers, chevrons). */
  size?: "md" | "sm";
  /** Flips the icon (open state of a disclosure chevron). */
  open?: boolean;
  children: ReactNode;
}

/** Small boxed icon button with a 44px-tall hit area. */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton({ label, size = "md", open, className, children, type = "button", ...rest }, ref) {
  return (
    <button ref={ref} type={type} className={cn(styles.button, className)} data-size={size} data-open={open || undefined} aria-label={label} data-tooltip={label} {...rest}>
      {children}
    </button>
  );
});

/** IconButton's look for an icon inside a larger clickable row (avoids nesting buttons). Decorative only. */
export function IconBox({ size = "md", open, className, children }: Pick<IconButtonProps, "size" | "open" | "className" | "children">) {
  return (
    <span className={cn(styles.button, className)} data-box data-size={size} data-open={open || undefined} aria-hidden>
      {children}
    </span>
  );
}

/** The close (×) button used by drawers and modals. */
export const CloseButton = forwardRef<HTMLButtonElement, Omit<IconButtonProps, "children" | "size">>(function CloseButton(props, ref) {
  return (
    <IconButton ref={ref} {...props}>
      <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden>
        <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </IconButton>
  );
});
