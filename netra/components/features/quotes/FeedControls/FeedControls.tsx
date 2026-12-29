"use client";

import { useState, type ReactNode } from "react";
import { SideDrawer } from "@netra/components/ui/SideDrawer";
import { SelectMenu } from "@netra/components/ui/SelectMenu";
import { MultiSelectMenu } from "@netra/components/ui/MultiSelectMenu";
import { ToggleSwitch } from "@netra/components/ui/ToggleSwitch";
import type { QuoteFilter, QuoteSort } from "@netra/types/quotesPage";
import styles from "./FeedControls.module.css";
import { Chevron } from "@netra/components/icons/Chevron";

export interface FeedControlsProps {
  filterFieldLabel: string;
  sortFieldLabel: string;
  /** Trigger text with an `{option}` slot, e.g. "Filtering: {option}". */
  filterLabel: string;
  /** Insurers to filter by; none picked = all insurers. */
  filterOptions: QuoteFilter[];
  filter: QuoteFilter[];
  onFilterChange: (picked: QuoteFilter[]) => void;
  /** Trigger text for none picked, and for two or more (`{count}`). */
  filterAllLabel: string;
  filterCountLabel: string;
  filterResetLabel: string;
  filterApplyLabel: string;
  sortLabel: string;
  sortOptions: { id: QuoteSort; label: string }[];
  sort: QuoteSort;
  onSortChange: (id: QuoteSort) => void;
  switchLabel: string;
  /** Mobile "Sort & Filter" button and sheet title. */
  sheetLabel: string;
  sheetTitle: string;
  sheetCloseLabel: string;
  immediateOnly: boolean;
  onImmediateOnlyChange: (on: boolean) => void;
}

function FilterIcon() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden>
      <path d="M2.5 4.5h11M4.5 8h7M6.5 11.5h3" stroke="var(--color-label-secondary)" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function SortIcon() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden>
      <path d="M2.5 4.5h11M2.5 8h7M2.5 11.5h3" stroke="var(--color-label-secondary)" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function FieldChevron() {
  return (
    <span className={styles.chevron}>
      <Chevron size={14} color="var(--color-label-tertiary)" />
    </span>
  );
}

function Dropdown<T extends string>({
  fieldLabel,
  label,
  options,
  value,
  onChange,
  icon,
}: {
  fieldLabel: string;
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
  icon: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.id === value) ?? options[0];
  const trigger = label.replace("{option}", current?.label ?? "");
  return (
    <div className={styles.field}>
      <span className={styles.fieldLabel}>{fieldLabel}</span>
      <div className={styles.dropdown} data-open={open || undefined}>
        <SelectMenu
          value={current?.label ?? ""}
          options={options.map((o) => o.label)}
          onChange={(picked) => {
            const next = options.find((o) => o.label === picked);
            if (next) onChange(next.id);
          }}
          ariaLabel={trigger}
          onOpenChange={setOpen}
          triggerLabel={trigger}
          triggerClassName={styles.trigger}
          adornment={
            <span className={styles.suffix}>
              <FieldChevron />
              <span className={styles.divider} />
              {icon}
            </span>
          }
        />
      </div>
    </div>
  );
}

function FilterDropdown(props: FeedControlsProps) {
  const { filter } = props;
  const [open, setOpen] = useState(false);
  const value =
    filter.length === 0 ? props.filterAllLabel : filter.length === 1 ? filter[0] : props.filterCountLabel.replace("{count}", String(filter.length));
  return (
    <div className={styles.field}>
      <span className={styles.fieldLabel}>{props.filterFieldLabel}</span>
      <div className={styles.dropdown} data-open={open || undefined}>
        <MultiSelectMenu
          value={filter}
          options={props.filterOptions}
          onChange={props.onFilterChange}
          triggerLabel={props.filterLabel.replace("{option}", value)}
          resetLabel={props.filterResetLabel}
          applyLabel={props.filterApplyLabel}
          onOpenChange={setOpen}
          triggerClassName={styles.trigger}
          adornment={
            <span className={styles.suffix}>
              <FieldChevron />
              <span className={styles.divider} />
              <FilterIcon />
            </span>
          }
        />
      </div>
    </div>
  );
}

/** Filter, sort and "Immediate Purchase Only" controls above the quote grid. Controlled: the feed owns the state. */
export function FeedControls(props: FeedControlsProps) {
  // Mobile sheet: picks are a draft until Apply Changes; Reset All restores all insurers and the first sort.
  const [sheetOpen, setSheetOpen] = useState(false);
  const [draftFilter, setDraftFilter] = useState<QuoteFilter[]>(props.filter);
  const [draftSort, setDraftSort] = useState<QuoteSort>(props.sort);
  const openSheet = () => {
    setDraftFilter(props.filter);
    setDraftSort(props.sort);
    setSheetOpen(true);
  };
  const apply = () => {
    props.onFilterChange(draftFilter);
    props.onSortChange(draftSort);
    setSheetOpen(false);
  };
  const changed = draftSort !== props.sort || draftFilter.length !== props.filter.length || draftFilter.some((f) => !props.filter.includes(f));
  const clean = draftFilter.length === 0 && draftSort === props.sortOptions[0]?.id;

  return (
    <>
    {/* Mobile: the switch and a "Sort & Filter" button; the fields move into a bottom sheet. */}
    <div className={styles.mobileBar}>
      <ToggleSwitch checked={props.immediateOnly} onChange={props.onImmediateOnlyChange} label={props.switchLabel} size="sm" />
      <button type="button" className={styles.sheetButton} onClick={openSheet} aria-haspopup="dialog">
        {props.sheetLabel}
        <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden>
          <path d="M2.5 4.5h11M4.5 8h7M6.5 11.5h3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      </button>
    </div>
    <SideDrawer
      open={sheetOpen}
      onClose={() => setSheetOpen(false)}
      title={props.sheetTitle}
      closeLabel={props.sheetCloseLabel}
      placement="bottom"
      headGap={24}
      footer={
        <div className={styles.sheetFoot}>
          <button type="button" className={styles.sheetReset} onClick={() => { setDraftFilter([]); setDraftSort(props.sortOptions[0]?.id ?? draftSort); }} disabled={clean}>
            {props.filterResetLabel}
          </button>
          <button type="button" className={styles.sheetApply} onClick={apply} disabled={!changed}>
            {props.filterApplyLabel}
          </button>
        </div>
      }
    >
      <div className={styles.sheetFields}>
        <Dropdown fieldLabel={props.sortFieldLabel} label={props.sortLabel} options={props.sortOptions} value={draftSort} onChange={setDraftSort} icon={<SortIcon />} />
        <FilterDropdown {...props} filter={draftFilter} onFilterChange={setDraftFilter} />
      </div>
    </SideDrawer>
    <div className={styles.row}>
      <div className={styles.dropdowns}>
        <FilterDropdown {...props} />
        <Dropdown fieldLabel={props.sortFieldLabel} label={props.sortLabel} options={props.sortOptions} value={props.sort} onChange={props.onSortChange} icon={<SortIcon />} />
      </div>
      <div className={styles.toggleBox}>
        <ToggleSwitch checked={props.immediateOnly} onChange={props.onImmediateOnlyChange} label={props.switchLabel} size="sm" />
      </div>
    </div>
    </>
  );
}
