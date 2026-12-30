"use client";

import { useEffect, useRef, useState } from "react";
import dayjs from "dayjs";
import styles from "./DatePicker.module.css";

export interface DatePickerProps {
  /** The picked day as YYYY-MM-DD, "" for none. */
  value: string;
  onPick: (iso: string) => void;
  /** First and last year in the year list (default: 60 back, 20 ahead). */
  minYear?: number;
  maxYear?: number;
}

const WEEKDAYS = [
  ["S", "Sunday"],
  ["M", "Monday"],
  ["T", "Tuesday"],
  ["W", "Wednesday"],
  ["T", "Thursday"],
  ["F", "Friday"],
  ["S", "Saturday"],
] as const;

const Arrow = ({ d }: { d: string }) => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
    <path d={d} stroke="currentColor" strokeWidth="1.647" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * DatePicker - the design system's calendar (Peetal, Date Picker): month and year with a year list, Previous and
 * Next month, the days in a 7-column grid, today in the brand tint, the picked day in the brand colour.
 * Usage: <DatePicker value="2027-12-31" onPick={(iso) => …} />
 */
export function DatePicker({ value, onPick, minYear, maxYear }: DatePickerProps) {
  const picked = value && dayjs(value).isValid() ? dayjs(value) : null;
  const [month, setMonth] = useState(() => (picked ?? dayjs()).startOf("month"));
  const [years, setYears] = useState(false);
  const yearRef = useRef<HTMLButtonElement>(null);
  const first = minYear ?? dayjs().year() - 60;
  const last = maxYear ?? dayjs().year() + 20;

  // The year list opens on the year you are looking at.
  useEffect(() => {
    if (years) yearRef.current?.scrollIntoView({ block: "center" });
  }, [years]);

  const blanks = month.day();
  const total = month.daysInMonth();
  const cells: (number | null)[] = [...Array(blanks).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
  const title = month.format("MMMM YYYY");

  return (
    <div role="dialog" aria-label="Date Picker" className={styles.picker} data-view={years ? "years" : "days"}>
      <div className={styles.header}>
        <button type="button" className={styles.title} aria-expanded={years} aria-label={`${title}, choose year`} onClick={() => setYears(!years)}>
          <span aria-live="polite">{title}</span>
          <span className={`${styles.control} ${styles.small}`} data-open={years || undefined}>
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden>
              <path d="M13 5.5L8 10.5L3 5.5" stroke="currentColor" strokeWidth="1.647" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </button>
        {!years && (
          <div className={styles.months}>
            <button type="button" className={styles.arrow} aria-label="Previous month" onClick={() => setMonth(month.subtract(1, "month"))}>
              <span className={styles.control}><Arrow d="M10.5 13L5.5 8L10.5 3" /></span>
            </button>
            <button type="button" className={styles.arrow} aria-label="Next month" onClick={() => setMonth(month.add(1, "month"))}>
              <span className={styles.control}><Arrow d="M5.5 3L10.5 8L5.5 13" /></span>
            </button>
          </div>
        )}
      </div>

      {years ? (
        <div className={styles.scroll}>
          <div className={styles.years}>
            {Array.from({ length: last - first + 1 }, (_, i) => first + i).map((y) => (
              <button
                key={y}
                type="button"
                ref={y === month.year() ? yearRef : undefined}
                className={styles.year}
                aria-pressed={y === month.year()}
                onClick={() => {
                  setMonth(month.year(y));
                  setYears(false);
                }}
              >
                {y}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div role="grid" aria-label={title}>
          <div className={styles.weekdays} role="row">
            {WEEKDAYS.map(([short, long]) => (
              <span key={long} role="columnheader" aria-label={long}>{short}</span>
            ))}
          </div>
          <div className={styles.weeks} role="rowgroup">
            {weeks.map((week, w) => (
              <div key={w} className={styles.week} role="row">
                {week.map((n, i) => {
                  if (!n) return <span key={i} role="gridcell" />;
                  const day = month.date(n);
                  const iso = day.format("YYYY-MM-DD");
                  return (
                    <span key={i} role="gridcell" aria-selected={iso === picked?.format("YYYY-MM-DD")}>
                      <button
                        type="button"
                        className={styles.day}
                        aria-label={day.format("D MMMM YYYY")}
                        aria-pressed={iso === picked?.format("YYYY-MM-DD")}
                        aria-current={day.isSame(dayjs(), "day") ? "date" : undefined}
                        onClick={() => onPick(iso)}
                      >
                        {n}
                      </button>
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
