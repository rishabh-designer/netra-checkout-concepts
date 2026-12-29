import type { CSSProperties } from "react";
import { cn } from "@netra/lib/utils";
import styles from "./Skeleton.module.css";

export interface SkeletonProps {
  /** Same variants as MUI Skeleton; "rounded" uses a 12px radius. */
  variant?: "text" | "rectangular" | "rounded" | "circular";
  width?: number | string;
  height?: number | string;
  /** Delay (ms) for the entrance and shimmer, to stagger a group of skeletons. */
  delay?: number;
  className?: string;
}

/** Shimmering placeholder block. Hidden from screen readers; the parent announces loading. */
export function Skeleton({ variant = "text", width, height, delay = 0, className }: SkeletonProps) {
  const style = {
    width,
    height,
    "--sk-delay": `${delay}ms`,
  } as CSSProperties;
  return <span aria-hidden className={cn(styles.skeleton, styles[variant], className)} style={style} />;
}
