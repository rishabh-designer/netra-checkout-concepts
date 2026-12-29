"use client";

import { useId, useState, type KeyboardEvent } from "react";
import type { CompanySearchContent } from "@netra/types/productPage";
import type { CompanyRecord } from "@netra/lib/live/useCompanySearch";
import { InteractiveInput } from "@netra/components/ui/InteractiveInput";
import { emitHeroPulse } from "@netra/lib/heroPulse";
import { CompanySuggest, defaultCompanyOption, findCompanyOptions, type CompanyOption } from "../CompanySuggest";
import styles from "./CompanyField.module.css";

export interface CompanyFieldProps {
  label?: string;
  placeholder: string;
  tooltip: string;
  content: CompanySearchContent;
  value: string;
  /** MCA registry matches for the value. */
  records: CompanyRecord[];
  searching?: boolean;
  /** True when the user chose "Enter New Company"; counts as ready at any length. */
  accepted: boolean;
  /** `record` is the picked MCA entry, if any. */
  onChange: (value: string, accepted: boolean, record?: CompanyRecord) => void;
  /** Called on Enter when the list is closed. */
  onSubmit: () => void;
  error?: string;
  /** Reserve space for the help row even when empty. */
  reserveHelp?: boolean;
  onFocus?: () => void;
}

export const companyReady = (value: string, accepted: boolean) => accepted || value.trim().length >= 4;

/** Legal company name input with MCA registry suggestions. */
export function CompanyField({ label, placeholder, tooltip, content, value, records, searching = false, accepted, onChange, onSubmit, error, reserveHelp = false, onFocus }: CompanyFieldProps) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  // -1 means the default row (first match, else the lead row).
  const [hovered, setHovered] = useState(-1);
  const options = findCompanyOptions(value, records, content);
  const active = hovered < 0 ? defaultCompanyOption(options) : hovered;
  const listShown = open && options.length > 0;

  const pick = (opt: CompanyOption | undefined) => {
    if (!opt) return;
    setOpen(false);
    setHovered(-1);
    if (opt.kind === "new") onChange(value, true);
    else {
      const { kind: _kind, ...record } = opt;
      onChange(opt.legalName, false, record);
    }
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

  return (
    <div className={styles.field} data-reserve={reserveHelp || undefined}>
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
          emitHeroPulse("typing");
        }}
        status={error ? "error" : companyReady(value, accepted) ? "success" : "empty"}
        helpText={error}
        helpTone="error"
        showHelp={!!error}
        clearable
        infoTooltip={tooltip}
        onSubmit={onSubmit}
        onKeyDown={onKey}
        onFocus={onFocus}
        onBlur={() => setOpen(false)}
        combobox={{ listId, expanded: listShown, activeId: `${listId}-${active}` }}
      />
      <CompanySuggest id={listId} open={open} query={value} options={options} active={active} content={content} searching={searching} onPick={pick} onHover={setHovered} />
    </div>
  );
}
