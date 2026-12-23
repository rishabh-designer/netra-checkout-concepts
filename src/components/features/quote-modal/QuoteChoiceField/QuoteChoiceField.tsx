"use client";

import { SegmentedField } from "@/components/ui/SegmentedField";
import type { FieldStatus } from "@/components/ui/InteractiveInput";
import type { QuoteModalField } from "@/types/productPage";
import styles from "./QuoteChoiceField.module.css";

interface Props {
  field: QuoteModalField;
  value: string;
  onChange: (value: string) => void;
  status: FieldStatus;
  helpText?: string;
}

/**
 * QuoteChoiceField - an onboarding "chips" question: a wrapping row of
 * single-choice pills (SegmentedField with `wrap`).
 * Usage: <QuoteChoiceField field={f} value={v} onChange={set} status="empty" />
 */
export function QuoteChoiceField({ field, value, onChange, status, helpText }: Props) {
  return (
    <div className={styles.field} data-field={field.key}>
      <SegmentedField
        label={field.label}
        mandatory={field.mandatory}
        options={field.options ?? []}
        wrap
        value={value}
        onChange={onChange}
        status={value ? status : "empty"}
        helpText={helpText}
        showHelp
      />
    </div>
  );
}
