"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useIsomorphicLayoutEffect } from "@netra/lib/hooks/useIsomorphicLayoutEffect";
import { SelectMenu, type SelectOptionGroup } from "@netra/components/ui/SelectMenu";
import { ghostFor } from "@netra/lib/completions";
import styles from "./InteractiveInput.module.css";
import {
  ChevronDown,
  Clear,
  Info,
  SearchIcon,
  StatusIcon,
  type FieldStatus,
} from "./icons";

export type { FieldStatus };
export type HelpTone = "neutral" | "error" | "success" | "basic";

export interface InteractiveInputProps {
  label?: string;
  mandatory?: boolean;
  /** Show the label row. Defaults to whether a `label` is given. */
  showLabel?: boolean;
  placeholder?: string;
  /** Fixed prefix like "+91" or "₹", shown in grey with a divider. */
  prefix?: string;
  helpText?: string;
  /** Inline link after the help text. */
  helpAction?: { label: string; onClick: () => void };
  helpTone?: HelpTone;
  /** "end" right-aligns the help text. */
  helpAlign?: "start" | "end";
  /** Reserve the 28px help row so the layout doesn't shift when help text appears. */
  showHelp?: boolean;
  /** "textarea" = multi-line (e.g. an address); icons pin to the top. */
  control?: "text" | "select" | "search" | "textarea";
  options?: string[];
  /** Select options grouped under headers. */
  optionGroups?: SelectOptionGroup[];
  /** A select that opens this in place of its options (a date picker); `value` is what the field shows. */
  panel?: (api: { pick: (value: string) => void }) => ReactNode;
  /** The select's mark in place of the chevron (a calendar). */
  selectIcon?: ReactNode;
  /** Show a filter box in the select's list (for long lists). */
  searchable?: boolean;
  /** Which options a typed filter keeps (see SelectMenu). */
  filterOptions?: (query: string, options: string[]) => string[];
  /** Search box placeholder and no-results line of a searchable select (see SelectMenu). */
  searchPlaceholder?: string;
  emptyLabel?: string;
  value: string;
  onChange?: (value: string) => void;
  onClear?: () => void;
  /** Render the value as read-only text (e.g. a system-known company name). */
  readOnly?: boolean;
  /** Read-only and greyed out. */
  locked?: boolean;
  clearable?: boolean;
  status?: FieldStatus;
  /** Returns an error message (→ error status + red help) or null when valid. */
  validate?: (value: string) => string | null;
  /** Focus on mount, desktop pointers only (no mobile keyboard pop). */
  autoFocusDesktop?: boolean;
  /** Always show the "typing" style, even without focus (for a field meant to be filled right away). */
  active?: boolean;
  /** Called when Enter is pressed in the input (e.g. submit the hero field). */
  onSubmit?: () => void;
  /** Makes the info icon a button that shows this tooltip on hover/focus. */
  infoTooltip?: string;
  /** Click on the info icon (the tooltip still shows on hover/focus). */
  onInfoClick?: () => void;
  name?: string;
  ariaLabel?: string;
  /** Value text size: sm = 14px, md = 16px (default), lg = 18px. Labels are always 12px. */
  size?: "sm" | "md" | "lg";
  /** "boxed" = border on all sides; the default "underline" has a bottom border only. */
  variant?: "underline" | "boxed";
  /** HTML input type / inputmode hint for text controls. */
  inputMode?: "text" | "numeric" | "email" | "tel";
  /** Browser autofill hint. Defaults from inputMode (email → email, tel → tel-national); comboboxes are always off. */
  autoComplete?: string;
  maxLength?: number;
  /** Focus / blur of the text input (e.g. to validate on blur). */
  onFocus?: () => void;
  onBlur?: () => void;
  /** Runs before Enter-to-submit; call preventDefault() to stop Enter submitting (e.g. it picked a suggestion). */
  onKeyDown?: (e: KeyboardEvent<HTMLInputElement>) => void;
  /** The text input drives a suggestion list (ARIA combobox). */
  combobox?: { listId: string; expanded: boolean; activeId?: string };
  /** Inline completions: the rest shows as grey ghost text after the caret; Tab, → or a tap accepts it. */
  completions?: string[];
}

/** Shared input field with label, status styling and a fixed-height help row (hero lead field and quote modal). */
/** Default autofill hint per inputMode. */
const AUTOFILL: Partial<Record<NonNullable<InteractiveInputProps["inputMode"]>, string>> = {
  email: "email",
  // The national number: the +91 is a fixed prefix outside the field.
  tel: "tel-national",
};

export function InteractiveInput({
  label,
  mandatory,
  showLabel = !!label,
  placeholder,
  prefix,
  helpText,
  helpAction,
  helpTone = "neutral",
  helpAlign = "start",
  showHelp = false,
  control = "text",
  options,
  optionGroups,
  searchable,
  panel,
  selectIcon,
  filterOptions,
  searchPlaceholder,
  emptyLabel,
  value,
  onChange,
  onClear,
  readOnly = false,
  locked = false,
  clearable = false,
  status = "empty",
  validate,
  autoFocusDesktop = false,
  active = false,
  onSubmit,
  infoTooltip,
  onInfoClick,
  name,
  ariaLabel,
  size = "md",
  variant = "underline",
  inputMode,
  autoComplete,
  maxLength,
  onFocus,
  onBlur,
  onKeyDown,
  combobox,
  completions,
}: InteractiveInputProps) {
  const inputRef = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  // Whether the press that started this click was a finger (see the box's onClick).
  const fingerTap = useRef(false);
  const uid = useId();
  const inputId = name ?? uid;
  const helpId = `${uid}-help`;
  const tipId = `${uid}-tip`;
  const [menuOpen, setMenuOpen] = useState(false);
  // The textarea grows with its text instead of scrolling; re-measure when the value or width changes.
  useIsomorphicLayoutEffect(() => {
    const el = inputRef.current;
    if (control !== "textarea" || !el) return;
    const fit = () => {
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight}px`;
    };
    fit();
    let width = el.clientWidth;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth === width) return; // its own height change: ignore
      width = el.clientWidth;
      fit();
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [control, value]);
  // Show the ghost completion only while focused, with the caret at the end and the text not scrolled.
  const [caretAtEnd, setCaretAtEnd] = useState(false);
  const trackCaret = () => {
    const el = inputRef.current;
    setCaretAtEnd(!!el && document.activeElement === el && el.selectionStart === el.value.length && el.selectionEnd === el.value.length && el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1);
  };
  const match = completions?.length && caretAtEnd ? ghostFor(value, completions) : null;
  const acceptGhost = () => {
    if (!match) return;
    onChange?.(match.accept);
    requestAnimationFrame(trackCaret);
  };
  const ghostKeys = (e: KeyboardEvent<HTMLElement>) => {
    if (match && !e.shiftKey && (e.key === "Tab" || e.key === "ArrowRight")) {
      e.preventDefault();
      acceptGhost();
    }
  };
  const caretEvents = completions?.length
    ? { onSelect: trackCaret, onKeyUp: trackCaret, onInput: () => requestAnimationFrame(trackCaret), onFocusCapture: () => requestAnimationFrame(trackCaret), onBlurCapture: () => setCaretAtEnd(false) }
    : {};
  // The field and its ghost share a box, so the ghost lines up with the text.
  const withGhost = (control: ReactNode) =>
    completions?.length ? (
      <span className={styles.control}>
        {control}
        {ghost}
      </span>
    ) : (
      control
    );
  const ghost = match && (
    <span className={styles.ghostMirror} aria-hidden>
      <span className={styles.ghostTyped}>{value}</span>
      <span
        className={styles.ghost}
        onPointerDown={(e) => {
          e.preventDefault(); // keep focus in the field
          acceptGhost();
        }}
      >
        {match.ghost}
      </span>
    </span>
  );

  // Autofocus on desktop only, so mobile keyboards don't pop up on load. matchMedia can throw in odd contexts.
  useEffect(() => {
    if (!autoFocusDesktop) return;
    try {
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        inputRef.current?.focus();
      }
    } catch {
      /* no-op */
    }
  }, [autoFocusDesktop]);

  const validationError = validate ? validate(value) : null;
  const effectiveStatus: FieldStatus = validationError ? "error" : status;
  const effectiveHelp = validationError ?? helpText;
  const effectiveTone: HelpTone = validationError ? "error" : helpTone;

  const loading = effectiveStatus === "loading";
  const isSelect = control === "select";
  const isSearch = control === "search";
  const isTextarea = control === "textarea";
  const isEmpty = !value;

  return (
    <div className={styles.field} data-size={size} data-variant={variant}>
      {showLabel && (
        <label className={styles.label} htmlFor={inputId}>
          {label}
          {mandatory && <span className={styles.req}>*</span>}
        </label>
      )}

      <div
        className={styles.wrapper}
        data-status={effectiveStatus}
        data-active={active || undefined}
        data-open={(isSelect && menuOpen) || undefined}
        data-multiline={isTextarea || undefined}
        data-locked={locked || undefined}
        // Phones: a tap anywhere on the box focuses the input (or opens a select); its buttons keep their own taps.
        onPointerDown={(e) => {
          fingerTap.current = e.pointerType === "touch";
        }}
        onClick={(e) => {
          if (!fingerTap.current || readOnly || locked || loading) return;
          if ((e.target as Element).closest("button, input, textarea, a, [role=listbox], [role=option]")) return;
          if (isSelect) e.currentTarget.querySelector<HTMLButtonElement>(`.${styles.selectTrigger}`)?.click();
          else inputRef.current?.focus();
        }}
      >
        {prefix && (
          <span className={styles.prefix} aria-hidden>
            {prefix}
          </span>
        )}

        {readOnly || locked ? (
          <span className={styles.value} data-tooltip-overflow data-empty={isEmpty || undefined}>
            {value || placeholder}
          </span>
        ) : isSelect ? (
          <SelectMenu
            id={inputId}
            value={value}
            options={options ?? []}
            groups={optionGroups}
            searchable={searchable}
            panel={panel}
            filter={filterOptions}
            searchPlaceholder={searchPlaceholder}
            emptyLabel={emptyLabel}
            placeholder={placeholder}
            onChange={onChange}
            disabled={loading}
            ariaLabel={ariaLabel ?? label}
            onOpenChange={setMenuOpen}
            // The chevron sits inside the trigger, so tapping it opens the list; a searchable list shows a magnifier.
            adornment={
              loading ? undefined : searchable ? (
                <span className={styles.searchMark}>
                  <SearchIcon />
                </span>
              ) : (
                <span className={styles.chevron} data-icon={selectIcon ? true : undefined}>
                  {selectIcon ?? <ChevronDown />}
                </span>
              )
            }
            triggerClassName={styles.selectTrigger}
          />
        ) : isTextarea ? (
          withGhost(<textarea
            id={inputId}
            ref={inputRef}
            rows={2}
            className={styles.textarea}
            name={name}
            aria-label={ariaLabel ?? label ?? placeholder}
            aria-invalid={effectiveStatus === "error" || undefined}
            data-empty={isEmpty ? true : undefined}
            placeholder={placeholder}
            value={value}
            disabled={loading}
            maxLength={maxLength}
            onChange={(e) => onChange?.(e.target.value)}
            onFocus={onFocus}
            onBlur={onBlur}
            onKeyDown={ghostKeys}
            {...caretEvents}
          />)
        ) : (
          withGhost(<input
            id={inputId}
            ref={inputRef}
            type="text"
            className={styles.input}
            name={name}
            aria-label={ariaLabel ?? label ?? placeholder}
            aria-describedby={effectiveHelp ? helpId : undefined}
            aria-invalid={effectiveStatus === "error" || undefined}
            data-empty={isEmpty ? true : undefined}
            placeholder={placeholder}
            value={value}
            disabled={loading}
            inputMode={inputMode === "text" ? undefined : inputMode}
            maxLength={maxLength}
            onChange={(e) => onChange?.(e.target.value)}
            onFocus={onFocus}
            onBlur={onBlur}
            role={combobox ? "combobox" : undefined}
            aria-autocomplete={combobox ? "list" : undefined}
            aria-expanded={combobox ? combobox.expanded : undefined}
            aria-controls={combobox?.listId}
            aria-activedescendant={combobox?.expanded ? combobox.activeId : undefined}
            autoComplete={combobox ? "off" : (autoComplete ?? (inputMode ? AUTOFILL[inputMode] : undefined))}
            onKeyDown={(e) => {
              ghostKeys(e);
              if (e.defaultPrevented) return;
              onKeyDown?.(e);
              if (!e.defaultPrevented && e.key === "Enter") onSubmit?.();
            }}
            {...caretEvents}
          />)
        )}

        <div className={styles.suffix}>
          {isSearch && !loading && <SearchIcon />}
          {clearable && !loading && !isSelect && !isSearch && value && (
            <button
              type="button"
              className={styles.clearBtn}
              aria-label="Clear"
              data-tooltip="Clear"
              onClick={() => {
                onClear?.();
                onChange?.("");
                inputRef.current?.focus();
              }}
            >
              <Clear />
            </button>
          )}
          {infoTooltip ? (
            // The shared TooltipLayer shows the tip; the hidden copy is for screen readers.
            <>
              <button
                type="button"
                className={styles.infoBtn}
                aria-label="More information"
                aria-describedby={tipId}
                data-tooltip={infoTooltip}
                data-tooltip-wrap
                data-tooltip-side="left"
                onClick={onInfoClick}
              >
                <Info />
              </button>
              <span id={tipId} hidden>
                {infoTooltip}
              </span>
            </>
          ) : (
            <Info />
          )}
          <span className={styles.divider} />
          <StatusIcon status={effectiveStatus} />
        </div>
      </div>

      {showHelp && (
        <div className={styles.help} data-tone={effectiveTone} data-align={helpAlign === "end" && !validationError ? "end" : undefined}>
          {effectiveHelp && (
            <p id={helpId} className={styles.helpText} data-tooltip-overflow>
              {effectiveHelp}
              {helpAction && !validationError && (
                <>
                  {" "}
                  <button type="button" className={styles.helpAction} onClick={helpAction.onClick}>
                    {helpAction.label}
                  </button>
                </>
              )}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
