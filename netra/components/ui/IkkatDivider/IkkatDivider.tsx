"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@netra/lib/utils";
import { IkkatMark } from "@netra/components/ui/IkkatMark";
import styles from "./IkkatDivider.module.css";

export interface IkkatDividerProps {
  /** Width in px per mark. A `--ikkat-unit` CSS variable overrides it (e.g. per breakpoint). */
  unit?: number;
  /** Mark height in px; each mark is twice as wide. */
  height?: number;
  color?: string;
  className?: string;
}

/** Full-width row of ikkat marks; the count adjusts to the container width. */
export function IkkatDivider({ unit = 20, height = 4, color, className }: IkkatDividerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const u = parseFloat(getComputedStyle(el).getPropertyValue("--ikkat-unit")) || unit;
      setCount(Math.max(2, Math.floor(el.clientWidth / u)));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [unit]);

  return (
    <div ref={ref} aria-hidden className={cn(styles.divider, className)}>
      {Array.from({ length: count }, (_, i) => (
        <IkkatMark key={i} pattern={i % 2 === 0 ? 1 : 2} width={height * 2} color={color} />
      ))}
    </div>
  );
}
