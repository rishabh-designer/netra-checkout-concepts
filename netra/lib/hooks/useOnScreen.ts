"use client";

import { useEffect, useState, type RefObject } from "react";

type Target = Element | null | RefObject<Element | null>;

export interface OnScreenOptions {
  /** Value before the first measurement. Use true (default) to pause work; false to delay work until seen. */
  initial?: boolean;
  rootMargin?: string;
}

const resolve = (target: Target) => (target && "current" in target ? target.current : target);

/**
 * Whether an element is in the viewport and its tab is visible. Pass the element
 * (from a callback ref kept in state) or a ref that is set on the first render.
 */
export function useOnScreen(target: Target, { initial = true, rootMargin = "0px" }: OnScreenOptions = {}): boolean {
  const [onScreen, setOnScreen] = useState(initial);

  useEffect(() => {
    const element = resolve(target);
    if (!element) return;
    // Very old browsers without IntersectionObserver: treat it as visible.
    if (typeof IntersectionObserver === "undefined") return void setOnScreen(true);
    let intersecting = initial;
    const update = () => setOnScreen(intersecting && !document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        intersecting = entry.isIntersecting;
        update();
      },
      { rootMargin }
    );
    observer.observe(element);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [target, initial, rootMargin]);

  return onScreen;
}
