import React from "react";
import style from "./style.module.css";

/**
 * PageButton — v4 design-system button (Figma: button.page component set)
 *
 * variant="prime"     → violet gradient, white text  (default)
 * variant="secondary" → white/violet-tint bg, violet text
 * variant="outline"   → white bg, thin violet border, violet text (Figma 5343:70092)
 */
const VARIANT_CLASS = {
  prime: "prime",
  secondary: "secondary",
  outline: "outline",
  orange: "orange",
  violet: "violet",
};

export default function PageButton({
  label,
  variant = "prime",
  onClick,
  type = "button",
  disabled = false,
  loading = false,
  className = "",
}) {
  const variantClass = style[VARIANT_CLASS[variant] ?? "prime"];
  const isOrange = variant === "orange";
  const isViolet = variant === "violet";
  const hasAlwaysVisibleIcon = isOrange || isViolet;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`${style.btn} ${variantClass} ${isOrange ? style.btnOrange : ""} ${disabled ? style.disabled : ""} ${loading ? style.loading : ""} ${className}`}
    >
      <span className={style.label}>
        {loading ? "Loading…" : label}
      </span>
      {!loading && (
        <span className={hasAlwaysVisibleIcon ? style.chevronOrange : style.chevron} aria-hidden="true">
          {isViolet ? <ArrowRight /> : <ChevronRight />}
        </span>
      )}
      {loading && <span className={style.spinner} />}
    </button>
  );
}

function ChevronRight() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M5.5 3L10.5 8L5.5 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ArrowRight() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M9.80474 3.52528C9.54439 3.26493 9.12228 3.26493 8.86193 3.52528C8.60158 3.78563 8.60158 4.20774 8.86193 4.46809L11.7239 7.33002L2.66667 7.33002C2.29848 7.33002 2 7.62849 2 7.99668C2 8.36487 2.29848 8.66335 2.66667 8.66335L11.7239 8.66335L8.86193 11.5253C8.60158 11.7856 8.60158 12.2077 8.86193 12.4681C9.12228 12.7284 9.54439 12.7284 9.80474 12.4681L13.8047 8.46809C14.0651 8.20774 14.0651 7.78563 13.8047 7.52528L9.80474 3.52528Z" fill="currentColor" />
    </svg>
  );
}
