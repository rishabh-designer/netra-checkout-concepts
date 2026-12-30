"use client";

import { displayText } from "@netra/lib/live/question-copy";
import { SquareCheckbox } from "@netra/components/ui/SquareCheckbox";
import styles from "./L1LocationCounts.module.css";

/* The site's location and subsidiary counts (classic BusinessLocationNameQuestion): one row per option, ticked
   by its name, with a count from 1 to 26. Same props and same stored answer as the classic question. */

interface Pick {
  id: number | string;
  noQuote?: boolean;
  name: string;
  count: number;
}

interface LocationCountsProps {
  question: { id: number | string; questionLabel: string; options?: { id: number | string; value: string; noQuote?: boolean }[] };
  value?: { name?: Record<string, Pick> | null };
  handleChange: (x: number, id: number | string, answer: { name: Record<string, Pick>; id: null }) => void;
  error?: string | false;
}

const MAX = 26;

export function L1LocationCounts({ question, value, handleChange, error }: LocationCountsProps) {
  const picks: Record<string, Pick> = value?.name ?? {};
  const save = (next: Record<string, Pick>) => handleChange(1, question.id, { name: next, id: null });
  const without = (id: number | string) => Object.fromEntries(Object.entries(picks).filter(([k]) => k !== String(id)));
  const setCount = (option: { id: number | string; value: string; noQuote?: boolean }, count: number) =>
    save(
      count < 1
        ? without(option.id)
        : { ...picks, [option.id]: { id: option.id, noQuote: option.noQuote, name: option.value, count: Math.min(count, MAX) } },
    );

  return (
    <div className={styles.field} data-field="">
      <p className={styles.label}>
        {displayText(question.questionLabel)}
        <span className={styles.req}>*</span>
      </p>
      {(question.options ?? []).map((option) => {
        const count = picks[option.id]?.count ?? 0;
        return (
          <div key={option.id} className={styles.row} data-on={count > 0 || undefined} data-error={(!!error && !count) || undefined}>
            <button type="button" className={styles.name} aria-pressed={count > 0} onClick={() => setCount(option, count ? 0 : 1)}>
              <SquareCheckbox state={count ? "checked" : "unchecked"} />
              {option.value}
            </button>
            <div className={styles.counter}>
              <button type="button" className={styles.step} aria-label={`Fewer in ${option.value}`} disabled={!count} onClick={() => setCount(option, count - 1)}>
                <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden>
                  <path d="M3.5 8h9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
              <span className={styles.count} aria-live="polite">
                {count}
              </span>
              <button type="button" className={styles.step} aria-label={`More in ${option.value}`} disabled={count >= MAX} onClick={() => setCount(option, count + 1)}>
                <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden>
                  <path d="M3.5 8h9M8 3.5v9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          </div>
        );
      })}
      {error && <p className={styles.error}>{error}</p>}
    </div>
  );
}
