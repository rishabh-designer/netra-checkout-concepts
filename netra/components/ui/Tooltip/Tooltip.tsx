"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useIsomorphicLayoutEffect } from "@netra/lib/hooks/useIsomorphicLayoutEffect";
import { createPortal } from "react-dom";
import { usePortalTarget } from "@netra/lib/portal";
import styles from "./Tooltip.module.css";

type Side = "top" | "bottom" | "left" | "right";
interface Tip {
  text: string;
  side: Side;
  /** Allow wrapping onto a few lines (data-tooltip-wrap). */
  wrap: boolean;
  x: number;
  y: number;
}

const GAP = 8;
const DELAY = 350;
/** A touch that moves more than this (px) is a scroll, not a tap. */
const TAP_SLOP = 10;
/** How long a tapped tip stays open, based on text length. */
const tapHold = (text: string) => Math.min(8000, 2500 + text.length * 40);

const TOOLTIP = "[data-tooltip], [data-tooltip-overflow]";
const CONTROL =
  "a[href], button, input, select, textarea, label, summary, [role=button], [role=tab], [role=option], [role=switch], [role=checkbox], [role=menuitem], [role=combobox], [role=link]";

/** On touch, show the tip only when a tap does nothing else: plain elements, disabled
 *  controls (the tip says why) and info buttons (data-tooltip-wrap). */
function tapWorthy(el: Element): boolean {
  const ctl = el.closest(CONTROL);
  if (!ctl) return true;
  // Skip tips that only repeat the control's name ("Send", "Close").
  if (el.getAttribute("data-tooltip") === el.getAttribute("aria-label") && !el.hasAttribute("data-tooltip-wrap")) return false;
  if (ctl.matches(":disabled, [aria-disabled='true']")) return true;
  if (ctl instanceof HTMLLabelElement && (ctl.control as HTMLInputElement | null)?.disabled) return true;
  return el === ctl && el.hasAttribute("data-tooltip-wrap");
}

/** The tip's text, or null. data-tooltip-overflow only shows while the text is cut off. */
function tipText(el: Element): string | null {
  if (el.hasAttribute("data-tooltip")) return el.getAttribute("data-tooltip");
  return el.scrollWidth > el.clientWidth + 1 ? el.textContent : null;
}

function place(el: Element, side: Side): [number, number] {
  const r = el.getBoundingClientRect();
  if (side === "bottom") return [r.left + r.width / 2, r.bottom + GAP];
  if (side === "left") return [r.left - GAP, r.top + r.height / 2];
  if (side === "right") return [r.right + GAP, r.top + r.height / 2];
  return [r.left + r.width / 2, r.top - GAP];
}

/**
 * One shared tooltip for the whole app, mounted once in the root layout.
 * Elements opt in with `data-tooltip` (text), `data-tooltip-side` (top/bottom/left/right),
 * `data-tooltip-wrap` (allow a few lines) or `data-tooltip-overflow` (full text, only while truncated).
 */
export function TooltipLayer() {
  const [tip, setTip] = useState<Tip | null>(null);
  const portalTarget = usePortalTarget();
  const timer = useRef<number | undefined>(undefined);
  const current = useRef<Element | null>(null);
  const tipRef = useRef<HTMLSpanElement>(null);
  const tipId = useId();

  // Nudge the tip back on screen if it overflows either edge.
  useIsomorphicLayoutEffect(() => {
    const el = tipRef.current;
    if (!el) return;
    el.style.marginLeft = "0px";
    const r = el.getBoundingClientRect();
    const over = r.right - (window.innerWidth - GAP);
    const under = GAP - r.left;
    if (over > 0) el.style.marginLeft = `${-over}px`;
    else if (under > 0) el.style.marginLeft = `${under}px`;
  }, [tip]);

  useEffect(() => {
    // Keep a tapped tip open through the focus change its own tap causes.
    let tapped = false;
    // The element the tip describes, and its own aria-describedby to restore.
    let described: { el: Element; prev: string | null } | null = null;
    const undescribe = () => {
      if (!described) return;
      if (described.prev === null) described.el.removeAttribute("aria-describedby");
      else described.el.setAttribute("aria-describedby", described.prev);
      described = null;
    };
    const close = () => {
      window.clearTimeout(timer.current);
      undescribe();
      setTip(null);
    };
    const hide = () => {
      close();
      current.current = null;
      tapped = false;
    };
    const onFocusOut = () => !tapped && hide();
    const open = (el: Element, text: string, wait: number, hold?: number) => {
      current.current = el;
      tapped = !!hold;
      timer.current = window.setTimeout(() => {
        let side = (el.getAttribute("data-tooltip-side") as Side | null) ?? "top";
        if (side === "top" && el.getBoundingClientRect().top < 48) side = "bottom";
        const [x, y] = place(el, side);
        setTip({ text, side, wrap: el.hasAttribute("data-tooltip-wrap"), x, y });
        const prev = el.getAttribute("aria-describedby");
        described = { el, prev };
        el.setAttribute("aria-describedby", prev ? `${prev} ${tipId}` : tipId);
        if (hold) timer.current = window.setTimeout(hide, hold);
      }, wait);
    };
    const show = (target: EventTarget | null) => {
      const el = (target as Element | null)?.closest?.(TOOLTIP);
      if (el === current.current) return;
      hide();
      if (!el) return;
      const text = tipText(el);
      if (text) open(el, text, DELAY);
    };
    // Escape closes an open tip without moving focus, and only the tip (not a dialog under it).
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !described) return;
      e.stopPropagation();
      close();
    };
    const onOver = (e: PointerEvent) => e.pointerType !== "touch" && show(e.target);
    const onFocus = (e: FocusEvent) => (e.target as Element).matches?.(":focus-visible") && show(e.target);

    // Any press hides the tip but remembers which one was open, so tapping
    // the same element again closes it instead of reopening it.
    const pressed = { el: null as Element | null };
    const onDown = () => {
      pressed.el = current.current;
      hide();
    };
    // Use touch events because they also fire on disabled controls.
    // Plain assignments on purpose: the production minifier mis-compiles destructuring here.
    let startX = 0;
    let startY = 0;
    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      startX = t.clientX;
      startY = t.clientY;
    };
    const onTouchEnd = (e: TouchEvent) => {
      const t = e.changedTouches[0];
      if (!t || e.touches.length || Math.hypot(t.clientX - startX, t.clientY - startY) > TAP_SLOP) return;
      // elementFromPoint also finds disabled elements.
      const el = document.elementFromPoint(t.clientX, t.clientY)?.closest(TOOLTIP);
      const again = !!el && el === pressed.el;
      pressed.el = null;
      if (!el || again || !tapWorthy(el)) return;
      const text = tipText(el);
      if (text) open(el, text, 0, tapHold(text));
    };

    window.addEventListener("keydown", onKey, true);
    document.addEventListener("pointerover", onOver);
    document.addEventListener("focusin", onFocus);
    document.addEventListener("focusout", onFocusOut);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("touchstart", onTouchStart, { passive: true });
    document.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("scroll", hide, true);
    return () => {
      hide();
      window.removeEventListener("keydown", onKey, true);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("focusout", onFocusOut);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("touchstart", onTouchStart);
      document.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("scroll", hide, true);
    };
  }, [tipId]);

  if (!tip || !portalTarget) return null;
  return createPortal(
    <span ref={tipRef} id={tipId} role="tooltip" className={styles.tip} data-side={tip.side} data-wrap={tip.wrap || undefined} style={{ left: tip.x, top: tip.y }}>
      {tip.text}
    </span>,
    portalTarget,
  );
}
