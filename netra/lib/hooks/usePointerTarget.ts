"use client";

import { useEffect, useRef, type RefObject } from "react";
import type { GazeTarget } from "@netra/lib/netrabot/gaze";
import { clamp } from "@netra/lib/netrabot/math";

export type PointerScope = "off" | "element" | "page";

export interface PointerTargetOptions {
  /** "element": only while the pointer is over the element; "page": anywhere. */
  scope: PointerScope;
  /** The target is measured from this element's centre. */
  element: Element | null;
}

/**
 * Pointer position relative to the bot, from -1 to 1 on each axis, or null.
 * Stored in a ref, not state, so mouse moves don't re-render.
 * Pass the element from state (a callback ref) so this re-attaches when it mounts.
 */
export function usePointerTarget({ scope, element }: PointerTargetOptions): RefObject<GazeTarget | null> {
  const target = useRef<GazeTarget | null>(null);

  useEffect(() => {
    target.current = null;
    if (scope === "off" || !element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const aim = (event: PointerEvent) => {
      const box = element.getBoundingClientRect();
      const halfWidth = scope === "page" ? window.innerWidth / 2 : box.width / 2;
      const halfHeight = scope === "page" ? window.innerHeight / 2 : box.height / 2;
      target.current = {
        x: clamp((event.clientX - (box.left + box.width / 2)) / halfWidth, -1, 1),
        y: clamp((event.clientY - (box.top + box.height / 2)) / halfHeight, -1, 1),
      };
    };
    const release = () => {
      target.current = null;
    };

    const listener = scope === "page" ? window : element;
    listener.addEventListener("pointermove", aim as EventListener);
    element.addEventListener("pointerleave", release);
    document.addEventListener("mouseleave", release);
    return () => {
      listener.removeEventListener("pointermove", aim as EventListener);
      element.removeEventListener("pointerleave", release);
      document.removeEventListener("mouseleave", release);
      target.current = null;
    };
  }, [scope, element]);

  return target;
}
