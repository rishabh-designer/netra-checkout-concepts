"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "@netra/lib/utils";
import styles from "./BackButton.module.css";

export interface BackButtonProps {
  children: ReactNode;
  /** A link when set; otherwise a button that calls `onClick`. */
  href?: string;
  onClick?: () => void;
  className?: string;
  /** brand (default): lilac outline, purple ink. neutral: grey hairline and ink on white. */
  tone?: "brand" | "neutral";
  /** sm (default): 12px label. md: 14px label, roomier; the arrow matches the label. */
  size?: "sm" | "md";
}

export const BackButton = forwardRef<HTMLAnchorElement & HTMLButtonElement, BackButtonProps>(function BackButton({ children, href, onClick, className, tone = "brand", size = "sm" }, ref) {
  const icon = size === "md" ? 14 : 12;
  const data = { "data-tone": tone, "data-size": size };
  const inner = (
    <>
      <svg viewBox="0 0 12 12" width={icon} height={icon} fill="none" aria-hidden>
        <path d="M10 6H2m3-3L2 6l3 3" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {children}
    </>
  );
  return href ? (
    <Link ref={ref} href={href} className={cn(styles.back, className)} onClick={onClick} {...data}>
      {inner}
    </Link>
  ) : (
    <button ref={ref} type="button" className={cn(styles.back, className)} onClick={onClick} {...data}>
      {inner}
    </button>
  );
});
