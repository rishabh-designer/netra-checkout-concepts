"use client";

import { Fragment, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@netra/lib/utils";
import { FilledCheck } from "@netra/components/ui/InteractiveInput/icons";
import { ShoppingBagIcon } from "@netra/components/icons/ShoppingBagIcon";
import styles from "./SelectMenu.module.css";

/** A labelled group of options. `tone: "immediate"` adds the Immediate Purchase bag icon. */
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
  /** Lets the parent field react to open/close (e.g. flip its chevron). */
  onOpenChange?: (open: boolean) => void;
  /** Shown on the trigger instead of the value (e.g. "Sorting: Default"). */
  triggerLabel?: string;
  /** Rendered inside the trigger after its text (e.g. a chevron). */
  adornment?: ReactNode;
  triggerClassName?: string;
  listClassName?: string;
  /** Grouped options with headers; replaces `options`. */
  groups?: SelectOptionGroup[];
  /** A long list: while open, the field itself takes the typing and narrows the options; rows wrap. */
  searchable?: boolean;
  /** Custom search filter; defaults to a case-insensitive "contains" match. */
  filter?: (query: string, options: string[]) => string[];
  searchPlaceholder?: string;
  /** Shown when the search has no matches. */
  emptyLabel?: string;
  /** Opens this in place of the options (a date picker): it calls `pick` with the value to set, which closes it. */
  panel?: (api: { pick: (value: string) => void }) => ReactNode;
}

/** Lists longer than this scroll inside the card. */
const SCROLL_AFTER = 8;

const matchAnywhere = (query: string, options: string[]) => {
  const q = query.trim().toLowerCase();
  return q ? options.filter((o) => o.toLowerCase().includes(q)) : options;
};

/**
 * Custom dropdown with keyboard support. The list is positioned against the
 * nearest positioned ancestor (the field wrapper).
 */
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Focuses the next (or previous) focusable element outside `root`, in document order. */
function focusBeside(root: HTMLElement | null, back: boolean) {
  if (!root) return;
  const outside = [...document.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => !root.contains(el) && el.getClientRects().length > 0);
  const after = (el: HTMLElement) => !!(root.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING);
  const target = back ? outside.filter((el) => !after(el)).pop() : outside.find(after);
  target?.focus();
}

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
  searchable = false,
  filter = matchAnywhere,
  searchPlaceholder = "Search by Keyword",
  emptyLabel = "No Matches",
  panel,
}: SelectMenuProps) {
  const allOptions = groups ? groups.flatMap((g) => g.options) : flatOptions;
  const [query, setQuery] = useState("");
  // Search results are shown flat, without group headers.
  const filtering = searchable && query.trim() !== "";
  const options = filtering ? filter(query, allOptions) : allOptions;
  const searchRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  // Show the Immediate Purchase icon if the selected value is in that group.
  const immediate = !!value && !!groups?.some((g) => g.tone === "immediate" && g.options.includes(value));
  const bag = (size: number) => <ShoppingBagIcon size={size} color="var(--color-success)" isAnimated={false} aria-hidden />;
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [open, setOpenState] = useState(false);
  const [active, setActive] = useState(-1);

  const setOpen = (next: boolean, refocus = true) => {
    setOpenState(next);
    onOpenChange?.(next);
    // The trigger shows again once the list closes: give it back the focus the search box had.
    if (!next && refocus && searchable && document.activeElement === searchRef.current) requestAnimationFrame(() => triggerRef.current?.focus());
    setQuery("");
    if (next) setActive(Math.max(0, allOptions.indexOf(value)));
  };

  useEffect(() => {
    if (open && searchable) searchRef.current?.focus({ preventScroll: true });
  }, [open, searchable]);
  // Keep the highlighted row in view during arrow-key navigation.
  useEffect(() => {
    if (!open || active < 0) return;
    listRef.current?.querySelector(`#${CSS.escape(`${listId}-${active}`)}`)?.scrollIntoView({ block: "nearest" });
  }, [open, active, listId]);

  // Close on outside press, and scroll the list into view when it opens near the bottom.
  useEffect(() => {
    if (!open) return;
    listRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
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
    // In the search box, Space types a space instead of picking.
    const inSearch = e.currentTarget === searchRef.current;
    if (e.key === "Escape" && open) {
      e.stopPropagation(); // close the list only, not the modal
      setOpen(false);
    } else if (e.key === "Tab") {
      if (inSearch) {
        // The search box goes when the list closes, so move on from the field ourselves (no keyboard trap).
        e.preventDefault();
        setOpen(false, false);
        const back = e.shiftKey;
        requestAnimationFrame(() => focusBeside(rootRef.current, back));
      } else if (open) setOpen(false);
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return setOpen(true);
      if (panel || !options.length) return;
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (i + step + options.length) % options.length);
    } else if (e.key === "Enter" || (e.key === " " && !inSearch)) {
      e.preventDefault();
      if (panel) setOpen(!open);
      else if (open && options[active] !== undefined) pick(options[active]);
      else if (!open) setOpen(true);
    }
  };

  // Searchable and open: the field itself takes the typing; the trigger hides until the list closes.
  const typing = open && searchable;

  return (
    <div ref={rootRef} className={styles.root}>
      {typing && (
        <input
          ref={searchRef}
          type="text"
          role="combobox"
          className={cn(styles.trigger, styles.searchInput, triggerClassName)}
          placeholder={searchPlaceholder}
          aria-label={ariaLabel ?? searchPlaceholder}
          aria-expanded
          aria-controls={listId}
          aria-activedescendant={active >= 0 && options[active] !== undefined ? `${listId}-${active}` : undefined}
          autoComplete="off"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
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

      {open && panel && <div className={styles.panel}>{panel({ pick })}</div>}

      {open && !panel && (
        <div
          ref={listRef}
          className={cn(styles.list, searchable && styles.searchList, listClassName)}
          data-scroll={searchable || allOptions.length > SCROLL_AFTER || undefined}
        >
          {options.length === 0 && <div className={styles.empty}>{emptyLabel}</div>}
          <ul id={listId} role="listbox" aria-label={ariaLabel} className={styles.options}>
          {options.map((opt, i) => {
            const selected = opt === value;
            const group = filtering ? undefined : groups?.find((g) => g.options[0] === opt);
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
        </div>
      )}
    </div>
  );
}
