"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@netra/lib/utils";
import styles from "./MultiSelectMenu.module.css";
import { netraImage } from "@netra/lib/images";

export interface MultiSelectMenuProps {
  /** Applied selections (empty = no filter). */
  value: string[];
  options: string[];
  onChange: (value: string[]) => void;
  /** Trigger text (e.g. "Filtering: 2 Insurers"). */
  triggerLabel: string;
  resetLabel: string;
  applyLabel: string;
  ariaLabel?: string;
  /** Called when the menu opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Rendered inside the trigger after its text (chevron, glyphs). */
  adornment?: ReactNode;
  triggerClassName?: string;
}

const same = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));

/**
 * Multi-select dropdown. Selections stay a draft until Apply (disabled until they change).
 * Keys: ↑/↓ move, Space toggles, Delete/Backspace resets, Enter applies, Esc/Tab close.
 */
export function MultiSelectMenu({ value, options, onChange, triggerLabel, resetLabel, applyLabel, ariaLabel, onOpenChange, adornment, triggerClassName }: MultiSelectMenuProps) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpenRaw] = useState(false);
  const setOpenState = (next: boolean) => {
    setOpenRaw(next);
    onOpenChange?.(next);
  };
  const [draft, setDraft] = useState<string[]>(value);
  const [active, setActive] = useState(-1);

  const setOpen = (next: boolean) => {
    setOpenState(next);
    if (next) {
      setDraft(value);
      setActive(0);
    }
  };

  // Clicking outside closes without applying.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const host = rootRef.current?.parentElement;
      if (host && !host.contains(e.target as Node)) setOpenState(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const toggle = (opt: string) => setDraft((d) => (d.includes(opt) ? d.filter((x) => x !== opt) : [...d, opt]));
  const changed = !same(draft, value);
  const apply = () => {
    onChange(options.filter((o) => draft.includes(o)));
    setOpenState(false);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "Escape" && open) {
      e.stopPropagation();
      setOpenState(false);
    } else if (e.key === "Tab") {
      if (open) setOpenState(false);
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return setOpen(true);
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (i + step + options.length) % options.length);
    } else if (e.key === " ") {
      e.preventDefault();
      if (open && active >= 0) toggle(options[active]);
      else setOpen(true);
    } else if ((e.key === "Delete" || e.key === "Backspace") && open) {
      e.preventDefault();
      setDraft([]);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (open) {
        if (changed) apply();
      } else setOpen(true);
    }
  };

  return (
    <div ref={rootRef} className={styles.root}>
      <button
        type="button"
        role="combobox"
        className={cn(styles.trigger, triggerClassName)}
        aria-label={ariaLabel ?? triggerLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
        aria-keyshortcuts={open ? "Delete" : undefined}
        onClick={() => setOpen(!open)}
        onKeyDown={onKeyDown}
      >
        <span className={styles.text} data-tooltip-overflow>{triggerLabel}</span>
        {adornment}
      </button>

      {open && (
        <div className={styles.panel}>
          <ul id={listId} role="listbox" aria-multiselectable className={styles.list}>
            {options.map((opt, i) => {
              const picked = draft.includes(opt);
              return (
                <li
                  key={opt}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={picked}
                  className={styles.option}
                  data-picked={picked || undefined}
                  data-active={i === active || undefined}
                  onPointerEnter={() => setActive(i)}
                  onPointerDown={(e) => e.preventDefault()}
                  onClick={() => toggle(opt)}
                >
                  <span className={styles.label} data-tooltip-overflow>{opt}</span>
                  {picked ? (
                    <img src={netraImage("media/checkbox-checked.svg")} alt="" aria-hidden className={styles.checked} />
                  ) : (
                    <span className={styles.box} aria-hidden />
                  )}
                </li>
              );
            })}
          </ul>
          <div className={styles.foot}>
            <button type="button" className={styles.reset} onPointerDown={(e) => e.preventDefault()} onClick={() => setDraft([])} disabled={draft.length === 0}>
              {resetLabel}
            </button>
            <button type="button" className={styles.apply} onPointerDown={(e) => e.preventDefault()} onClick={apply} disabled={!changed}>
              {applyLabel}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
