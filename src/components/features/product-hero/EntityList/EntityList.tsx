"use client";

import { FilledCheck, StrokeCheck } from "@/components/ui/InteractiveInput/icons";
import styles from "./EntityList.module.css";

export interface EntityListProps {
  /** The registered entities by the customer's company name. */
  entities: { legalName: string; cin: string }[];
  /** Before each number ("CIN"). */
  idLabel: string;
  /** Names the group for assistive tech (the step's title). */
  label: string;
  /** The picked entity's index, or -1. */
  selected: number;
  onSelect: (index: number) => void;
}

/**
 * EntityList — Confirm Company's list (Figma 895:21298): each registered
 * entity by the customer's company name, its CIN under it, so they pick
 * theirs. A soft card that scrolls past five; the picked row darkens and
 * its tick fills purple.
 * Usage: <EntityList entities={company.entities} idLabel="CIN" label="Confirm Company" selected={i} onSelect={setI} />
 */
export function EntityList({ entities, idLabel, label, selected, onSelect }: EntityListProps) {
  return (
    <div className={styles.card}>
      <div className={styles.list} role="radiogroup" aria-label={label}>
        {entities.map((e, i) => (
          <button
            key={e.legalName}
            type="button"
            role="radio"
            aria-checked={i === selected}
            className={styles.row}
            onClick={() => onSelect(i)}
          >
            <span className={styles.text}>
              <span className={styles.name}>{e.legalName}</span>
              <span className={styles.cin}>
                {idLabel}: {e.cin}
              </span>
            </span>
            <span className={styles.tick} aria-hidden>
              {i === selected ? <FilledCheck color="var(--color-brand-primary)" /> : <StrokeCheck color="var(--color-label-disabled)" />}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
