import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from "react";
import { forwardRef } from "react";
import { ArrowRight } from "@netra/components/icons/ArrowRight";
import { cn } from "@netra/lib/utils";
import styles from "./Button.module.css";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: "primary" | "secondary" | "outline";
  /** Trailing arrow that nudges right on hover. */
  arrow?: boolean;
  /** Full width, with the arrow pushed to the right. */
  block?: boolean;
  /** Tooltip shown while disabled, explaining why. */
  blockedTip?: string;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({ tone = "primary", arrow, block, blockedTip, disabled, className, children, type = "button", onClick, ...rest }, ref) {
  // With a reason to show, stay focusable (aria-disabled) so keyboard users get the tip too.
  const explained = !!disabled && !!blockedTip;
  return (
    <button
      ref={ref}
      type={type}
      className={cn(styles.button, className)}
      data-tone={tone}
      data-arrow={arrow || undefined}
      data-block={block || undefined}
      disabled={disabled && !explained}
      aria-disabled={explained || undefined}
      data-tooltip={explained ? blockedTip : undefined}
      onClick={explained ? (e) => e.preventDefault() : onClick}
      {...rest}
    >
      {arrow ? <span>{children}</span> : children}
      {arrow && <ArrowRight size={16} className={styles.arrow} />}
    </button>
  );
});

export interface ButtonLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement>, Pick<ButtonProps, "tone" | "arrow" | "block"> {}

/** A link styled as a Button. */
export function ButtonLink({ tone = "primary", arrow, block, className, children, ...rest }: ButtonLinkProps) {
  return (
    <a className={cn(styles.button, className)} data-tone={tone} data-arrow={arrow || undefined} data-block={block || undefined} {...rest}>
      {arrow ? <span>{children}</span> : children}
      {arrow && <ArrowRight size={16} className={styles.arrow} />}
    </a>
  );
}
