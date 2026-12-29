"use client";

import { Fragment, type PointerEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { CompanySearchContent } from "@netra/types/productPage";
import type { CompanyRecord } from "@netra/lib/live/useCompanySearch";
import { ErrorMark, FilledCheck } from "@netra/components/ui/InteractiveInput/icons";
import styles from "./CompanySuggest.module.css";
import { EASE_OUT } from "@netra/lib/motion";

/**
 * One suggestion row:
 * - "new": the disabled lead row with the "Enter New Company" link
 * - "record": a matched MCA entry
 */
export type CompanyOption = { kind: "new" } | ({ kind: "record" } & CompanyRecord);

export function findCompanyOptions(query: string, records: CompanyRecord[], search: CompanySearchContent): CompanyOption[] {
  if (query.trim().length < search.minChars) return [];
  return [{ kind: "new" }, ...records.map((r) => ({ kind: "record" as const, ...r }))];
}

/** Index Enter picks by default: the first match, else the lead row. */
export function defaultCompanyOption(options: CompanyOption[]): number {
  return Math.max(0, options.findIndex((o) => o.kind !== "new"));
}

export interface CompanySuggestProps {
  id: string;
  open: boolean;
  query: string;
  options: CompanyOption[];
  /** Index of the highlighted row. */
  active: number;
  content: CompanySearchContent;
  searching?: boolean;
  onPick: (option: CompanyOption) => void;
  onHover: (index: number) => void;
}

/** Company name suggestions dropdown. The parent input handles the keyboard. */
export function CompanySuggest({ id, open, query, options, active, content, searching = false, onPick, onHover }: CompanySuggestProps) {
  const reduced = useReducedMotion();
  const keepFocus = (e: PointerEvent) => e.preventDefault(); // the input keeps focus
  // Show "No result" only once the search has finished with no matches.
  const hasRecords = options.some((o) => o.kind === "record");
  const leadLabel = hasRecords
    ? content.notListedLabel
    : searching
      ? content.searchingLabel
      : content.noResultLabel.replace("{query}", query.trim());

  return (
    <AnimatePresence>
      {open && options.length > 0 && (
        <motion.ul
          id={id}
          role="listbox"
          className={styles.list}
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
          transition={{ duration: 0.18, ease: EASE_OUT }}
        >
          {options.map((opt, i) => {
            const on = i === active;
            const heading = opt.kind === "record" && options[i - 1]?.kind !== "record" ? content.recordsLabel : null;
            return (
              <Fragment key={opt.kind === "new" ? "new" : `record-${opt.cin}`}>
                {heading && (
                  <li role="presentation" className={styles.divider}>
                    <span className={styles.dividerLabel}>{heading}</span>
                    <span className={styles.dividerLine} />
                  </li>
                )}
                {opt.kind === "new" ? (
                  <li
                    id={`${id}-${i}`}
                    role="option"
                    aria-selected={on}
                    aria-disabled
                    className={styles.option}
                    data-kind="new"
                    onPointerEnter={() => onHover(i)}
                    onPointerDown={keepFocus}
                  >
                    <span className={styles.label}>
                      {leadLabel}{" "}
                      <button type="button" className={styles.newLink} onClick={() => onPick(opt)}>
                        {content.newCompanyLabel}
                      </button>
                    </span>
                    <ErrorMark color="var(--color-input-stroke)" />
                  </li>
                ) : (
                  <li
                    id={`${id}-${i}`}
                    role="option"
                    aria-selected={on}
                    className={styles.option}
                    data-kind="record"
                    data-active={on || undefined}
                    onPointerEnter={() => onHover(i)}
                    onPointerDown={keepFocus}
                    onClick={() => onPick(opt)}
                  >
                    <span className={styles.stack}>
                      <span className={styles.label} data-tooltip-overflow>{opt.name}</span>
                      <span className={styles.registered} data-tooltip-overflow>
                        <span className={styles.registeredLabel}>{content.registeredLabel}</span> {opt.registered}
                      </span>
                    </span>
                    <FilledCheck color={on ? "var(--color-success)" : "var(--color-input-stroke)"} />
                  </li>
                )}
              </Fragment>
            );
          })}
        </motion.ul>
      )}
    </AnimatePresence>
  );
}
