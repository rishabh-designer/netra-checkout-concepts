"use client";

import { useId, useState } from "react";
import styles from "./Disclaimer.module.css";
import { Chevron } from "@netra/components/icons/Chevron";
import { IconButton } from "@netra/components/ui/IconButton";

export interface DisclaimerProps {
  title: string;
  toggleLabel: string;
  paragraphs: string[];
  /** Text in the paragraphs to show as a link, and where it goes (the phone number, the email address). */
  links?: Record<string, string>;
  /** Starts open (the success page); the chevron still folds it. */
  defaultOpen?: boolean;
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function withLinks(text: string, links: Record<string, string>) {
  const keys = Object.keys(links);
  if (!keys.length) return text;
  return text.split(new RegExp(`(${keys.map(escape).join("|")})`)).map((part, i) =>
    links[part] ? (
      <a key={i} href={links[part]} className={styles.link}>
        {part}
      </a>
    ) : (
      part
    ),
  );
}

export function Disclaimer({ title, toggleLabel, paragraphs, links = {}, defaultOpen = false }: DisclaimerProps) {
  const [open, setOpen] = useState(defaultOpen);
  const bodyId = useId();
  return (
    <section className={styles.wrap}>
      <div className={styles.head}>
        <h2 className={styles.title}>{title}</h2>
        <IconButton size="sm" label={toggleLabel} open={open} aria-expanded={open} aria-controls={bodyId} onClick={() => setOpen((o) => !o)}>
          <Chevron size={14} />
        </IconButton>
      </div>
      {open && (
        <div id={bodyId} className={styles.body}>
          {paragraphs.map((p) => (
            <p key={p.slice(0, 32)}>{withLinks(p, links)}</p>
          ))}
        </div>
      )}
    </section>
  );
}
