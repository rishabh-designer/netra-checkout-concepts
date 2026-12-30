"use client";

import type { ReactNode } from "react";
import { displayText } from "@netra/lib/live/question-copy";
import { ToggleSwitch } from "@netra/components/ui/ToggleSwitch";
import styles from "./L1AddOn.module.css";

export interface AddOnCardProps {
  title: string;
  body?: string;
  image?: string | null;
  on: boolean;
  onToggle: (on: boolean) => void;
  /** What opens under the card while it's switched on. */
  children?: ReactNode;
}

/** The design's add-on card (Figma 3316:81949): picture, name and line with a switch; clicking the card flips it. */
export function AddOnCard({ title: siteTitle, body, image, on, onToggle, children }: AddOnCardProps) {
  const title = displayText(siteTitle);
  return (
    <div className={styles.card} data-field="" data-open={on || undefined}>
      <div className={styles.head} onClick={() => onToggle(!on)}>
        {image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img className={styles.image} src={image} alt="" width={56} height={56} />
        )}
        <div className={styles.text}>
          <p className={styles.title}>{title}</p>
          {body && <p className={styles.body}>{displayText(body)}</p>}
        </div>
        {/* The switch handles its own click. */}
        <span onClick={(e) => e.stopPropagation()}>
          <ToggleSwitch checked={on} onChange={onToggle} ariaLabel={title} />
        </span>
      </div>
      {on && children}
    </div>
  );
}
