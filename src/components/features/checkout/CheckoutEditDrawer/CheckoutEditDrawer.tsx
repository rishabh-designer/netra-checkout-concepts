"use client";

import { useEffect, useState } from "react";
import { completionsFor } from "@/lib/completions";
import { onEnterSubmit } from "@/lib/enter-submit";
import { SideDrawer } from "@/components/ui/SideDrawer";
import type { CheckoutField, CheckoutUpload, CheckoutUploadCopy, WcFormStep } from "@/types/checkout";
import type { CheckoutState } from "../useCheckout";
import { StepForm } from "../StepForm";
import { WcStepForm } from "../WcStepForm";
import styles from "./CheckoutEditDrawer.module.css";
import { Button } from "@/components/ui/Button";

export interface CheckoutEditDrawerProps {
  /** Open (the section being edited) or closed. */
  section: string | null;
  /** Workmen's Compensation: the step being edited, shown as it shows on
   *  the step (from the draft), in place of the fields below. */
  wcStep?: WcFormStep;
  title: string;
  /** KYC numbers (index-aligned with `uploads`). */
  fields: CheckoutField[];
  /** Company details, under `companyTitle`. */
  companyFields: CheckoutField[];
  companyTitle: string;
  uploads: CheckoutUpload[];
  uploadCopy: CheckoutUploadCopy;
  co: CheckoutState;
  labels: { save: string; close: string };
  onClose: () => void;
}

/**
 * CheckoutEditDrawer — edits Verification (KYC, then Company) from Review in the shared
 * SideDrawer (r32, same shell as View All Features). The step's own fields
 * open prefilled with what the user entered; changes live in a draft until
 * "Save Changes" (enabled once everything mandatory is valid) writes them back.
 * Usage: <CheckoutEditDrawer section="verification" title="Verification" fields={kyc} companyFields={company} companyTitle="…" uploads={…} co={co} … />
 */
export function CheckoutEditDrawer({ section, wcStep, title, fields: kycFields, companyFields, companyTitle, uploads: doUploads, uploadCopy, co, labels, onClose }: CheckoutEditDrawerProps) {
  const [draft, setDraft] = useState<Record<string, string>>({});
  // WC: the step's fields as the draft has them (a revealed field joins).
  const wcView = wcStep && section ? co.wcStep(wcStep, (k) => draft[k] ?? co.current(k)) : null;
  const fields = wcView ? wcView.fields : [...kycFields, ...companyFields];
  const uploads = wcView ? wcView.uploads : doUploads;

  // A fresh draft from the live values each time a section opens.
  useEffect(() => {
    if (!section) return;
    const next: Record<string, string> = {};
    for (const f of fields) next[f.key] = co.valueOf(f);
    for (const u of uploads) next[u.key] = co.get(u.key);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDraft(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section]);

  const value = (f: CheckoutField) => draft[f.key] ?? co.valueOf(f);
  const valid =
    fields.every((f) => !f.mandatory || (value(f).trim() && !co.errorOf(f, value(f)))) &&
    uploads.every((u) => !!draft[u.key]);

  const save = () => {
    co.set(draft);
    onClose();
  };

  return (
    <SideDrawer
      open={!!section}
      onClose={onClose}
      title={title}
      closeLabel={labels.close}
      width={480}
      footer={
        <Button block disabled={!valid} onClick={save}>
          {labels.save}
        </Button>
      }
    >
      <div className={styles.body} onKeyDown={onEnterSubmit(save, valid)}>
        {wcView && (
          <WcStepForm
            view={wcView}
            uploadCopy={uploadCopy}
            stacked
            model={{
              value,
              status: (f) => co.statusOf(f, value(f)),
              error: (f) => co.errorOf(f, value(f)),
              file: (key) => draft[key] ?? "",
              onChange: (key, v) => setDraft((d) => ({ ...d, ...co.patchFor(key, v, (k) => d[k] ?? co.current(k)) })),
              completions: (f) => {
                const read = (k: string) => draft[k] ?? co.current(k);
                return completionsFor(f.key, { pincode: read("pincode"), place: read("place"), emailDomain: co.companyDomain });
              },
            }}
          />
        )}
        {section && !wcView && (
          <StepForm
            step="verification"
            fields={kycFields}
            companyFields={companyFields}
            companyTitle={companyTitle}
            uploads={uploads}
            uploadCopy={uploadCopy}
            stacked
            model={{
              value,
              status: (f) => co.statusOf(f, value(f)),
              error: (f) => co.errorOf(f, value(f)),
              file: (key) => draft[key] ?? "",
              fetched: (key) => co.isFetched(key, draft[key] ?? ""),
              onChange: (key, v) => setDraft((d) => ({ ...d, ...co.patchFor(key, v, (k) => d[k] ?? "") })),
              completions: (f) => {
                const read = (k: string) => {
                  const field = fields.find((x) => x.key === k);
                  return draft[k] ?? (field ? co.valueOf(field) : co.get(k));
                };
                return completionsFor(f.key, { pincode: read("pincode"), place: read("place"), emailDomain: co.companyDomain });
              },
            }}
          />
        )}
      </div>
    </SideDrawer>
  );
}
