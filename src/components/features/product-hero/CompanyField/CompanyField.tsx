"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import type { CompanySearchContent } from "@/types/productPage";
import { InteractiveInput } from "@/components/ui/InteractiveInput";
import { emitHeroPulse } from "@/lib/heroPulse";
import { CompanySuggest, defaultCompanyOption, findCompanyOptions, type CompanyOption, type CompanySuggestMode } from "../CompanySuggest";
import styles from "./CompanyField.module.css";

export interface CompanyFieldProps {
  /** The label row over the field (the start modal); none in the hero. */
  label?: string;
  placeholder: string;
  tooltip: string;
  content: CompanySearchContent;
  value: string;
  /** Taken as a new company ("Enter New Company?"): ready whatever its length. */
  accepted: boolean;
  onChange: (value: string, accepted: boolean) => void;
  /** Enter with the list shut: go on. */
  onSubmit: () => void;
  /** Demo shortcut: the info icon cycles these names (one per case). */
  demoNames?: string[];
  /** An error in the help row (the hero, sent empty). */
  error?: string;
  /** Keep the help row's 28 under the field (the start modal's stack). */
  reserveHelp?: boolean;
  onFocus?: () => void;
}

/** A typed name is ready from 4 letters, or once taken as a new company. */
export const companyReady = (value: string, accepted: boolean) => accepted || value.trim().length >= 4;

/**
 * CompanyField — a new customer's legal company name (the start modal, or
 * the hero in the company-first flow), with the MCA type-ahead under it, so
 * they pick their registered entity instead of us guessing. "Enter New
 * Company?" takes the typed name as it is. Enter picks the highlighted row,
 * or goes on once the list is shut.
 * Usage: <CompanyField label={l} placeholder={p} tooltip={t} content={search} value={v} accepted={a} onChange={set} onSubmit={go} reserveHelp />
 */
export function CompanyField({ label, placeholder, tooltip, content, value, accepted, onChange, onSubmit, demoNames, error, reserveHelp = false, onFocus }: CompanyFieldProps) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  // The list's mode (a typed new company once went to an MCA search request;
  // "Enter New Company?" now just accepts the name); clearing resets it.
  const [mode, setMode] = useState<CompanySuggestMode>("search");
  // -1 = the default row (the first match, else the lead row).
  const [hovered, setHovered] = useState(-1);
  const options = findCompanyOptions(value, content, mode);
  const active = hovered < 0 ? defaultCompanyOption(options) : hovered;
  const listShown = open && options.length > 0;
  const fieldRef = useRef<HTMLDivElement>(null);

  const pick = (opt: CompanyOption | undefined) => {
    if (!opt) return;
    setOpen(false);
    setHovered(-1);
    if (opt.kind === "new") onChange(value, true);
    else if (opt.kind === "record") onChange(opt.legalName, false);
    emitHeroPulse("typing");
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!listShown) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setHovered((active + step + options.length) % options.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      pick(options[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  // Hidden demo shortcut: the info icon cycles the demo names (A → B → C → A);
  // clearing the field starts the cycle over.
  const [demoIndex, setDemoIndex] = useState(-1);
  const cycleDemo = () => {
    if (!demoNames?.length) return;
    const next = (demoIndex + 1) % demoNames.length;
    setDemoIndex(next);
    onChange(demoNames[next], false);
    setMode("search");
    setOpen(false);
    // Back to the field, so Enter goes on (not the icon again).
    fieldRef.current?.querySelector("input")?.focus();
  };

  return (
    <div className={styles.field} data-reserve={reserveHelp || undefined} ref={fieldRef}>
      <InteractiveInput
        size="lg"
        label={label}
        mandatory={!!label}
        placeholder={placeholder}
        name="legal-company-name"
        value={value}
        onChange={(v) => {
          onChange(v, false);
          setOpen(true);
          setHovered(-1);
          if (!v.trim()) setMode("search");
          emitHeroPulse("typing");
        }}
        status={error ? "error" : companyReady(value, accepted) ? "success" : "empty"}
        helpText={error}
        helpTone="error"
        showHelp={!!error}
        clearable
        onClear={() => {
          setDemoIndex(-1);
          setMode("search");
        }}
        infoTooltip={tooltip}
        onInfoClick={cycleDemo}
        onSubmit={onSubmit}
        onKeyDown={onKey}
        onFocus={onFocus}
        onBlur={() => setOpen(false)}
        combobox={{ listId, expanded: listShown, activeId: `${listId}-${active}` }}
      />
      <CompanySuggest id={listId} open={open} query={value} options={options} active={active} content={content} onPick={pick} onHover={setHovered} />
    </div>
  );
}
