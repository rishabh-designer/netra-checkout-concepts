"use client";

import { useRef, type ReactNode } from "react";
import type { QuotesHeaderContent } from "@netra/types/quotesPage";
import { MailIcon, type MailIconHandle } from "@netra/components/icons/MailIcon";
import styles from "./QuotesHeader.module.css";

export interface QuotesHeaderProps {
  content: QuotesHeaderContent;
  logoHref?: string;
  /** CTA icon; defaults to the animated mail icon. */
  icon?: ReactNode;
  /** Without it the CTA is hidden. */
  onCta?: () => void;
  /** Overrides `content.ctaLabel`. */
  label?: string;
  tone?: "primary" | "secondary";
  /** Shows the CTA as a pressed toggle. */
  ctaPressed?: boolean;
  /** Put `icon` after the label instead of before. */
  iconAfter?: boolean;
  variant?: "fill" | "outline";
  /** Optional extra filled button before the CTA. */
  leadCta?: { label: string; onClick: () => void; onHover?: () => void };
}

/** Top bar for the Quotes and Checkout pages: logo on the left, CTA on the right. */
export function QuotesHeader({ content, logoHref = "/", icon, onCta, ctaPressed, iconAfter = false, label, tone = "primary", variant = "fill", leadCta }: QuotesHeaderProps) {
  const mailRef = useRef<MailIconHandle>(null);
  return (
    <header className={styles.bar}>
      <a href={logoHref} className={styles.logo} aria-label={content.logoAlt}>
        <img src={content.logoSrc} alt={content.logoAlt} />
      </a>
      <div className={styles.actions}>
      {leadCta && (
        <button type="button" className={styles.cta} onClick={leadCta.onClick} onMouseEnter={leadCta.onHover}>
          {leadCta.label}
        </button>
      )}
      {onCta && (
      <button
        type="button"
        className={styles.cta}
        data-tone={tone === "secondary" ? "secondary" : undefined}
        data-variant={variant === "outline" ? "outline" : undefined}
        onClick={onCta}
        aria-pressed={ctaPressed}
        onMouseEnter={() => mailRef.current?.startAnimation()}
        onMouseLeave={() => mailRef.current?.stopAnimation()}
      >
        {!iconAfter && (icon ?? <MailIcon ref={mailRef} size={12} aria-hidden className={styles.ctaIcon} />)}
        <span>{label ?? content.ctaLabel}</span>
        {iconAfter && icon}
      </button>
      )}
      </div>
    </header>
  );
}
