"use client";

import { createContext, useContext, useEffect, useId, type KeyboardEvent, type ReactNode } from "react";
import dayjs from "dayjs";
import { ToWords } from "to-words";
import { InteractiveInput, type FieldStatus, type HelpTone } from "@netra/components/ui/InteractiveInput";
import { CalendarIcon, DatePicker } from "@netra/components/ui/DatePicker";
import { SegmentedField } from "@netra/components/ui/SegmentedField";
import type { SelectOptionGroup } from "@netra/components/ui/SelectMenu";
import { ADDON_COPY } from "@netra/lib/live/copy";
import { displayText, fieldCopy, noteInTooltip, type FieldCopy } from "@netra/lib/live/question-copy";
import { groupRupees, rupeesInWords } from "@netra/lib/live/rupees";
import { cn } from "@netra/lib/utils";
import { PredictedSumInsured, useSumInsuredPrediction } from "./SumInsuredPrediction";
import styles from "./L1Controls.module.css";

/* The site's L1 questions drawn with the onboarding's own fields. Each control takes the
   same props as the classic one it replaces, so answers, validation and saving are unchanged. */

/** An L1 option as the form passes it (from the API, sometimes remapped). */
interface L1Option {
  id?: string | number;
  value?: string | number | null;
  name?: string | null;
  displayValue?: string;
  fullName?: string;
  is_popular?: boolean;
  [key: string]: unknown;
}

/** Submits the current L1 section (a no-op while it can't be submitted). */
export const L1SubmitContext = createContext<() => void>(() => {});

/** D&O prefill: picks show "Fetching…" while it loads; answers it filled in ask to be checked. */
export interface L1Prefill {
  waiting: boolean;
  /** Option labels the prefill guessed from the web: shown yellow until the customer changes them. */
  fetched: ReadonlySet<string>;
  fetchingLabel: string;
  fetchedHelp: string;
}
export const L1PrefillContext = createContext<L1Prefill | null>(null);

/** Shown just above the coverage question when it ends the form (the lead flow's email). */
export const L1BeforeCoverageContext = createContext<{ questionId: string; content: ReactNode } | null>(null);
/** The form passes some controls the question's id as `id`, others as `name`. */
function useBeforeCoverage(...ids: unknown[]): ReactNode {
  const before = useContext(L1BeforeCoverageContext);
  return before && ids.some((id) => id != null && String(id) === before.questionId) ? before.content : null;
}

/** Holds the step's Continue: for what the form doesn't check itself (an amount inside a composite answer). */
export const L1HoldContext = createContext<((key: string, hold: boolean) => void) | null>(null);
export function useHoldContinue(hold: boolean) {
  const report = useContext(L1HoldContext);
  const key = useId();
  useEffect(() => {
    if (!hold) return;
    report?.(key, true);
    return () => report?.(key, false);
  }, [report, key, hold]);
}

/** Select lists longer than this open with a filter box. */
const SEARCH_AFTER = 8;
/** A list's placeholder, search and empty line, in the design's words. */
const listCopy = (copy: FieldCopy, size: number) => {
  const searchable = size > SEARCH_AFTER || (!!copy.empty && size > 0);
  return {
    searchable,
    placeholder: (searchable ? copy.placeholder : copy.placeholder?.replace(/^Search\b/, "Select")) ?? "Select",
    searchPlaceholder: searchable && copy.placeholder?.startsWith("Search") ? copy.placeholder : undefined,
    emptyLabel: copy.empty,
  };
};

const toWords = new ToWords({
  localeCode: "en-IN",
  converterOptions: { currency: false, ignoreDecimal: false, ignoreZeroCurrency: false, doNotAddOnly: true },
});

/** Enter submits the section instead of letting the browser submit the L1 <form>. */
function submitOnEnter(e: KeyboardEvent<HTMLInputElement>, submit: () => void) {
  if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
  e.preventDefault();
  submit();
}

const labelOf = (option: L1Option, field: string = "name") =>
  displayText(String(option[field] ?? option.name ?? option.displayValue ?? option.value ?? option.fullName ?? ""));

const statusOf = (error: unknown, filled: boolean): FieldStatus => (error ? "error" : filled ? "success" : "empty");

/** Maps option labels to options (first one wins on duplicates). */
function byLabel(options: L1Option[], field?: string) {
  const map = new Map<string, L1Option>();
  options.forEach((o) => {
    const label = labelOf(o, field);
    if (label && !map.has(label)) map.set(label, o);
  });
  return map;
}

/* ---- FloatInput: text, text-area and number questions ---- */

interface TextProps {
  label?: string;
  tooltip?: string;
  type?: string;
  value?: string | number | null;
  onChange?: (event: { target: { name?: string; value: string } }) => void;
  errors?: string | false;
  prefix?: string;
  as?: string;
  placeholder?: string;
  maxLength?: number;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
  showNumberInWords?: boolean;
}

export function L1Text({
  label,
  tooltip,
  type,
  value,
  onChange,
  errors,
  prefix,
  as,
  placeholder,
  maxLength,
  disabled,
  required,
  name,
  onKeyDown,
  showNumberInWords,
}: TextProps) {
  const submit = useContext(L1SubmitContext);
  const shownLabel = label && displayText(label);
  const copy = fieldCopy(shownLabel);
  const isNumber = type === "number";
  const text = value == null ? "" : String(value);
  // Rupees read with Indian commas, and in lakh and crore under the field; the answer stays plain digits.
  const rupees = isNumber && (prefix === "₹" || !!copy.rupees);
  const amount = isNumber && !rupees && showNumberInWords ? parseInt(text, 10) : NaN;
  const words = rupees ? rupeesInWords(text) || undefined : Number.isNaN(amount) ? undefined : toWords.convert(amount);
  return (
    <div data-field="">
      <InteractiveInput
        label={shownLabel}
        mandatory={!!required}
        control={as === "textarea" ? "textarea" : "text"}
        value={rupees ? groupRupees(text) : text}
        onChange={(v) => {
          // As FloatInput: no leading spaces; a number takes digits only.
          const next = isNumber ? v.replace(/\D/g, "") : v.replace(/^\s+/, "");
          onChange?.({ target: { name, value: next } });
        }}
        prefix={rupees ? "₹" : prefix}
        // The form's floating-label placeholder is a lone &nbsp;.
        placeholder={placeholder?.trim() ? placeholder : (copy.placeholder ?? (rupees ? ADDON_COPY.placeholder : undefined))}
        inputMode={isNumber ? "numeric" : undefined}
        maxLength={maxLength}
        locked={disabled}
        clearable={!disabled}
        status={statusOf(errors, text.trim() !== "")}
        helpText={errors || words}
        helpTone={errors ? "error" : "neutral"}
        showHelp
        infoTooltip={copy.tooltip ?? (tooltip || undefined)}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (!e.defaultPrevented) submitOnEnter(e, submit);
        }}
      />
    </div>
  );
}

/* ---- Date questions: the dropdown field, with the design system's date picker ---- */

interface DateProps {
  label?: string;
  tooltip?: string;
  /** The saved answer (anything dayjs reads), if any. */
  value?: unknown;
  /** The answer as YYYY-MM-DD. */
  onChange: (iso: string) => void;
  error?: string | false;
  required?: boolean;
  disabled?: boolean;
}

export function L1Date({ label, tooltip, value, onChange, error, required, disabled }: DateProps) {
  const iso = value && dayjs(value as string).isValid() ? dayjs(value as string).format("YYYY-MM-DD") : "";
  return (
    <div data-field="">
      <InteractiveInput
        label={label && displayText(label)}
        mandatory={!!required}
        control="select"
        value={iso ? dayjs(iso).format("DD/MM/YYYY") : ""}
        placeholder="Select a date"
        selectIcon={<CalendarIcon />}
        panel={({ pick }) => <DatePicker value={iso} onPick={(d) => pick(dayjs(d).format("DD/MM/YYYY"))} />}
        onChange={(shown) => {
          const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(shown);
          if (m) onChange(`${m[3]}-${m[2]}-${m[1]}`);
        }}
        locked={disabled}
        status={statusOf(error, !!iso)}
        helpText={error || undefined}
        helpTone="error"
        showHelp
        infoTooltip={tooltip || undefined}
      />
    </div>
  );
}

/* ---- A pick from a list: Yes/No pills for two options, else a dropdown ---- */

interface ChoiceProps {
  label?: string;
  tooltip?: string;
  required?: boolean;
  error?: string | false;
  helpText?: string;
  disabled?: boolean;
  showLabel?: boolean;
  options: L1Option[];
  /** Option field to use as the label. */
  field?: string;
  /** Selected option's label ("" for none). */
  selected: string;
  onPick: (option: L1Option) => void;
  groups?: SelectOptionGroup[];
  forceSelect?: boolean;
  /** The question's id, under either name. */
  id?: string | number;
  name?: string | number;
}

/** A pick, with the email above it when it's the coverage question that ends the form. */
function L1Choice(props: ChoiceProps) {
  const before = useBeforeCoverage(props.id, props.name);
  return (
    <>
      {before}
      <ChoiceField {...props} />
    </>
  );
}

function ChoiceField({
  label: siteLabel,
  tooltip: siteTooltip,
  required,
  error,
  helpText,
  disabled,
  showLabel,
  options,
  field,
  selected,
  onPick,
  groups,
  forceSelect = false,
}: ChoiceProps) {
  const prefill = useContext(L1PrefillContext);
  const labels = byLabel(options, field);
  const label = siteLabel && displayText(siteLabel);
  const copy = fieldCopy(label);
  const tooltip = copy.tooltip ?? siteTooltip;
  const pick = (l: string) => {
    const option = labels.get(l);
    if (option && !disabled) onPick(option);
  };
  const help = error || helpText;
  const tone: HelpTone = error ? "error" : "neutral";
  const pills = !forceSelect && labels.size === 2;
  // A two-way pick whose options carry a line (Fire's Owner / Tenant) shows it under each.
  const lines = [...labels.values()].map((o) => (typeof o.description === "string" ? displayText(o.description) : ""));
  const notes = lines.every(Boolean) ? lines : undefined;
  if (prefill?.waiting && !pills) {
    return (
      <div data-field="">
        <InteractiveInput label={label} showLabel={showLabel} mandatory={!!required} control="select" options={[]} value="" placeholder={prefill.fetchingLabel} locked status="loading" infoTooltip={tooltip || undefined} />
      </div>
    );
  }
  const fetched = !!selected && !!prefill?.fetched.has(selected) && !error;
  if (pills) {
    return (
      <div data-field="">
        <SegmentedField
          label={label}
          showLabel={showLabel}
          mandatory={!!required}
          infoTooltip={tooltip || undefined}
          options={[...labels.keys()]}
          notes={notes}
          value={selected}
          onChange={pick}
          status={selected ? "success" : "empty"}
          helpText={help || undefined}
          helpTone={tone}
          showHelp
        />
      </div>
    );
  }
  return (
    <div data-field="">
      <InteractiveInput
        label={label}
        showLabel={showLabel}
        mandatory={!!required}
        control="select"
        options={[...labels.keys()]}
        optionGroups={groups}
        {...listCopy(copy, labels.size)}
        value={selected}
        onChange={pick}
        locked={disabled}
        status={fetched ? "fuzzy" : statusOf(error && !selected, selected !== "")}
        helpText={help || (fetched ? prefill?.fetchedHelp : undefined)}
        helpTone={fetched && !help ? "basic" : tone}
        showHelp
        infoTooltip={tooltip || undefined}
      />
    </div>
  );
}

interface RadioProps {
  label?: string;
  tooltip?: string;
  options?: L1Option[];
  selectedValue?: unknown;
  required?: boolean;
  onChange: (option: L1Option) => void;
  optionField?: string;
  error?: string | false;
  helpText?: string;
  disabled?: boolean;
  /** The question's id. */
  name?: string | number;
}

/** The selected option's label (options keep their answer text in `value`). */
function radioSelected(options: L1Option[], selectedValue: unknown, field: string) {
  if (selectedValue == null || selectedValue === "" || Array.isArray(selectedValue)) return "";
  const picked = options.find((o) => String(o.value) === String(selectedValue));
  return picked ? labelOf(picked, field) : "";
}

export function L1BooleanRadio({ options = [], selectedValue, optionField = "value", onChange, ...rest }: RadioProps) {
  return (
    <L1Choice
      {...rest}
      options={options}
      field={optionField}
      selected={radioSelected(options, selectedValue, optionField)}
      onPick={onChange}
    />
  );
}

export function L1ChipRadio({ options = [], selectedValue, optionField = "name", onChange, ...rest }: RadioProps) {
  return (
    <L1Choice
      {...rest}
      options={options}
      field={optionField}
      selected={radioSelected(options, selectedValue, optionField)}
      onPick={onChange}
    />
  );
}

interface SelectProps {
  label?: string;
  tooltip?: string;
  options?: L1Option[];
  value?: unknown;
  onChange: (value: L1Option["value"], option: L1Option) => void;
  required?: boolean;
  error?: string | false;
  disabled?: boolean;
  hideLabel?: boolean;
  /** The question's id. */
  id?: string | number;
  /** The question's optionType. */
  name?: string;
}

export function L1Select({ options = [], value, onChange, hideLabel, name, ...rest }: SelectProps) {
  const prediction = useSumInsuredPrediction();
  const beforeCoverage = useBeforeCoverage(rest.id);
  // As SelectDropdown: the value is the option's id, or an answer object.
  const id =
    value && typeof value === "object" ? ((value as L1Option).value ?? (value as L1Option).name) : value;
  const current = id == null || id === "" ? undefined : options.find((o) => o.value == id || o.name == id);
  // The Risk step's coverage question shows a predicted cover (SumInsuredPrediction).
  if (prediction && name === "limitOfLiability") {
    const labels = byLabel(options);
    return (
      <>
      {beforeCoverage}
      <PredictedSumInsured
        prediction={prediction}
        label={hideLabel ? undefined : rest.label && displayText(rest.label)}
        tooltip={rest.tooltip}
        required={rest.required}
        error={rest.error}
        options={[...labels.keys()]}
        ids={[...labels.values()].map((o) => String(o.value))}
        selected={current ? labelOf(current) : ""}
        onPick={(l) => {
          const option = labels.get(l);
          if (option && !rest.disabled) onChange(option.value, option);
        }}
        searchable={labels.size > SEARCH_AFTER}
      />
      </>
    );
  }
  return (
    <L1Choice
      {...rest}
      showLabel={!hideLabel}
      options={options}
      selected={current ? labelOf(current) : ""}
      onPick={(option) => onChange(option.value, option)}
      forceSelect
    />
  );
}

/* ---- ChipRadioWithDropDown: the popular options first, then the rest ---- */

interface ChipDropdownProps {
  label?: string;
  tooltip?: string;
  options?: L1Option[];
  value?: unknown;
  onChange: (option: L1Option) => void;
  required?: boolean;
  error?: string | false;
  /** The question's id. */
  name?: string | number;
}

export function L1ChipRadioWithDropDown({ options = [], value, onChange, ...rest }: ChipDropdownProps) {
  const popular = options.filter((o) => o.is_popular);
  const others = options.filter((o) => !o.is_popular);
  const ordered = [...popular, ...others];
  const current = value == null || value === "" ? undefined : options.find((o) => o.value == value);
  const groups: SelectOptionGroup[] | undefined =
    popular.length && others.length
      ? [
          { label: "Popular", options: [...byLabel(popular).keys()] },
          { label: "Others", options: [...byLabel(others).keys()].filter((l) => !byLabel(popular).has(l)) },
        ]
      : undefined;
  return (
    <L1Choice
      {...rest}
      options={ordered}
      selected={current ? labelOf(current) : ""}
      onPick={onChange}
      groups={groups}
      forceSelect={ordered.length > 2}
    />
  );
}

/** A question's note (admin-provided HTML), unless the design has it in the field's tooltip. */
export function L1QuestionInfo({ text }: { text: string }) {
  if (noteInTooltip(text)) return null;
  return <div className={styles.note} dangerouslySetInnerHTML={{ __html: text }} />;
}

/** Shows the answer's consequence (FLOP / MLOP: covered or not). */
export function L1QuestionAlert({ value, text }: { value: "success" | "error"; text: ReactNode }) {
  return (
    <p className={styles.alert} data-tone={value} role="status">
      {text}
    </p>
  );
}

/** Fallback: a question with no custom control keeps its classic look. `actions` wraps the
 *  form's extra buttons (FLOP/MLOP's Fill Form); its Continue is the modal's own button. */
export function L1Island({ children, actions = false }: { children?: ReactNode; actions?: boolean }) {
  return (
    <div data-classic="" className={cn(styles.island, actions && styles.actions)}>
      {children}
    </div>
  );
}
