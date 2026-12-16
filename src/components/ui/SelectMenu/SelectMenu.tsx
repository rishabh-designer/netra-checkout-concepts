"use client";

import { Fragment, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { FilledCheck } from "@/components/ui/InteractiveInput/icons";
import { ShoppingBagIcon } from "@/components/icons/ShoppingBagIcon";
import styles from "./SelectMenu.module.css";

/** A titled run of options. `tone: "immediate"` marks options bought on the
 *  spot (the quote cards' Immediate Purchase bag on the header and the
 *  chosen value). */
export interface SelectOptionGroup {
  label: string;
  options: string[];
  tone?: "immediate";
}

export interface SelectMenuProps {
  id?: string;
  value: string;
  options: string[];
  placeholder?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
  ariaLabel?: string;
  /** Reports open/close so the host field can theme itself (chevron flip). */
  onOpenChange?: (open: boolean) => void;
  /** Trigger text in place of the value (e.g. "Sorting: Default"). */
  triggerLabel?: string;
  /** Rendered inside the trigger after its text (chevron, glyphs). */
  adornment?: ReactNode;
  triggerClassName?: string;
  /** Extra class on the floating option list (width, max height). */
  listClassName?: string;
  /** Splits the list under group headers; takes the place of `options`. */
  groups?: SelectOptionGroup[];
  /** A long list: a filter box tops it, and typing narrows the options
   *  (case-insensitive, anywhere in the text). `empty` shows when nothing
   *  matches. Groups are dropped while a filter is typed. */
  search?: { placeholder: string; empty: string };
}

/**
 * SelectMenu — the DSL dropdown: a trigger that reads like the field's value
 * text, and a floating option list under the field. Every row carries a round
 * tick on the right — muted grey, green on the selected option. Keyboard:
 * ↑/↓ move, Enter/Space pick, Esc/Tab close (Esc never reaches the modal).
 * Rendered by InteractiveInput for control="select"; the list anchors to the
 * nearest positioned ancestor (the field wrapper).
 * Usage: <SelectMenu value={v} options={opts} onChange={setV} placeholder="Select…" />
 */
export function SelectMenu({
  id,
  value,
  options: flatOptions,
  placeholder = "Select…",
  onChange,
  disabled = false,
  ariaLabel,
  onOpenChange,
  triggerLabel,
  adornment,
  triggerClassName,
  listClassName,
  groups,
  search,
}: SelectMenuProps) {
  const [query, setQuery] = useState("");
  const allOptions = groups ? groups.flatMap((g) => g.options) : flatOptions;
  const needle = query.trim().toLowerCase();
  const options = needle ? allOptions.filter((o) => o.toLowerCase().includes(needle)) : allOptions;
  const searchRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  // The chosen value carries its group's mark (Immediate Purchase).
  const immediate = !!value && !!groups?.some((g) => g.tone === "immediate" && g.options.includes(value));
  const bag = (size: number) => <ShoppingBagIcon size={size} color="var(--color-success)" isAnimated={false} aria-hidden />;
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpenState] = useState(false);
  const [active, setActive] = useState(-1);

  const setOpen = (next: boolean) => {
    setOpenState(next);
    onOpenChange?.(next);
    // Focus was in the search box: hand it back to the trigger once it shows.
    if (!next && search && document.activeElement === searchRef.current) requestAnimationFrame(() => triggerRef.current?.focus());
    setQuery("");
    if (next) setActive(Math.max(0, allOptions.indexOf(value)));
  };

  // Outside press closes; the list is brought into view inside the form's
  // scroll area when it opens near the bottom.
  useEffect(() => {
    if (!open) return;
    listRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    searchRef.current?.focus({ preventScroll: true });
    const onDown = (e: PointerEvent) => {
      const host = rootRef.current?.parentElement;
      if (host && !host.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const pick = (opt: string) => {
    onChange?.(opt);
    setOpen(false);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (disabled) return;
    if (e.key === "Escape" && open) {
      e.stopPropagation(); // close the list only, not the modal
      setOpen(false);
    } else if (e.key === "Tab") {
      if (open) setOpen(false);
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return setOpen(true);
      const step = e.key === "ArrowDown" ? 1 : -1;
      if (options.length) setActive((i) => (i + step + options.length) % options.length);
    } else if (e.key === "Enter" || (e.key === " " && e.currentTarget.tagName === "BUTTON")) {
      e.preventDefault();
      if (open && active >= 0 && options[active]) pick(options[active]);
      else setOpen(true);
    }
  };

  // Searchable and open: the field itself takes the typing (DSL select:
  // dropdown, "Search by Keyword"); the trigger hides until the list closes.
  const typing = open && !!search;

  return (
    <div ref={rootRef} className={styles.root}>
      {typing && (
        <input
          ref={searchRef}
          type="text"
          role="combobox"
          className={cn(styles.trigger, styles.searchInput, triggerClassName)}
          placeholder={search.placeholder}
          aria-label={ariaLabel ?? search.placeholder}
          aria-expanded
          aria-controls={listId}
          aria-activedescendant={active >= 0 && options[active] ? `${listId}-${active}` : undefined}
          autoComplete="off"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "Tab") e.preventDefault(); // stay in the box until Esc or a pick
            onKeyDown(e);
          }}
        />
      )}
      <button
        hidden={typing}
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        className={cn(styles.trigger, triggerClassName)}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
        data-empty={value ? undefined : true}
        disabled={disabled}
        onClick={() => setOpen(!open)}
        onKeyDown={onKeyDown}
      >
        {adornment ? (
          <span className={styles.lead}>
            <span className={styles.text} data-tooltip-overflow>{triggerLabel ?? (value || placeholder)}</span>
            {immediate && <span className={styles.mark}>{bag(14)}</span>}
          </span>
        ) : (
          triggerLabel ?? (value || placeholder)
        )}
        {adornment}
      </button>

      {open && (
        <ul ref={listRef} id={listId} role="listbox" className={cn(styles.list, search && styles.searchList, listClassName)}>
          {search && !options.length && (
            <li role="presentation" className={styles.searchEmpty}>
              {search.empty}
            </li>
          )}
          {options.map((opt, i) => {
            const selected = opt === value;
            const group = needle ? undefined : groups?.find((g) => g.options[0] === opt);
            return (
              <Fragment key={opt}>
              {group && (
                <li role="presentation" className={styles.groupLabel} data-tone={group.tone}>
                  {group.tone === "immediate" && bag(12)}
                  {group.label}
                </li>
              )}
              <li
                id={`${listId}-${i}`}
                role="option"
                aria-selected={selected}
                className={styles.option}
                data-active={i === active || undefined}
                onPointerEnter={() => setActive(i)}
                onPointerDown={(e) => e.preventDefault()} // keep focus on the trigger
                onClick={() => pick(opt)}
              >
                <span className={styles.label} data-tooltip-overflow>{opt}</span>
                <FilledCheck color={selected ? "var(--color-success)" : "var(--color-input-stroke)"} />
              </li>
              </Fragment>
            );
          })}
        </ul>
      )}
    </div>
  );
}
