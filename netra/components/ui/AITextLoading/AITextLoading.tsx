"use client";

/** Text with a shimmering gradient sweep (adapted from kokonutui's AI-Text-Loading). Static under reduced motion. */

import { cn } from "@netra/lib/utils";
import styles from "./AITextLoading.module.css";

export interface AITextLoadingProps {
  text: string;
  className?: string;
}

export function AITextLoading({ text, className }: AITextLoadingProps) {
  return <span className={cn(styles.shimmer, className)}>{text}</span>;
}
