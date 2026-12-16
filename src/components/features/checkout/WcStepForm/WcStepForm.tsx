"use client";

import { UploadField } from "@/components/ui/UploadField";
import { ToggleSwitch } from "@/components/ui/ToggleSwitch";
import type { CheckoutUploadCopy } from "@/types/checkout";
import type { WcStepView } from "../useCheckout";
import { StepForm, type FormModel } from "../StepForm";
import styles from "./WcStepForm.module.css";

export interface WcStepFormProps {
  /** The step as it shows now (useCheckout's wcStep). */
  view: WcStepView;
  uploadCopy: CheckoutUploadCopy;
  model: FormModel;
  /** Single column (edit drawer). */
  stacked?: boolean;
}

/**
 * WcStepForm — one Workmen's Compensation checkout step: its field groups
 * (Project Details: Worker Details with the read-only "Type of Business"
 * line, then Risk Location under its own title and hairline), each in
 * StepForm's two-column grid (addresses full width), then the step's
 * uploads (KYC) under their hint line.
 * Usage: <WcStepForm view={co.wcStep("project")!} uploadCopy={content.upload} model={model} />
 */
export function WcStepForm({ view, uploadCopy, model, stacked = false }: WcStepFormProps) {
  // A switch's field reads as the form does: an edit, else its seed.
  const toggleValue = (key: string) => {
    const f = view.fields.find((x) => x.key === key);
    return f ? model.value(f) : model.file(key);
  };
  const groups = view.groups.filter((g) => g.fields.length || g.trio.length || g.subline || g.toggle);
  const upload = (u: (typeof view.uploads)[number]) => (
    <UploadField
      key={u.key}
      label={u.label}
      title={u.title}
      mandatory
      accept={u.accept}
      fileName={model.file(u.key)}
      onChange={(name) => model.onChange(u.key, name)}
      copy={uploadCopy}
    />
  );
  // Upload first, the field it fills beside it (GST certificate, then GSTIN).
  if (view.chrome.uploadsBeside && view.uploads.length) {
    return (
      <div className={styles.uploads} data-stacked={stacked || undefined}>
        <div className={styles.part}>{view.uploads.map(upload)}</div>
        <StepForm step="company" fields={view.fields} uploadCopy={uploadCopy} model={model} stacked />
      </div>
    );
  }
  return (
    <div className={styles.parts}>
      {groups.map((g, i) => (
        <div key={g.title ?? i} className={styles.part}>
          {g.title && (
            <>
              <div className={styles.partHead}>
                <h2 className={styles.partTitle}>{g.title}</h2>
                {g.toggle && (
                  <div className={styles.chip}>
                    <ToggleSwitch
                      size="sm"
                      label={g.toggle.label}
                      checked={toggleValue(g.toggle.key) === g.toggle.on}
                      onChange={(on) => model.onChange(g.toggle!.key, on ? g.toggle!.on : g.toggle!.off)}
                    />
                  </div>
                )}
              </div>
              <hr className={styles.partRule} />
            </>
          )}
          {g.subline && <p className={styles.subline}>{g.subline}</p>}
          {(g.fields.length > 0 || g.trio.length > 0) && (
            <div>
              {g.fields.length > 0 && <StepForm step="company" fields={g.fields} uploadCopy={uploadCopy} model={model} stacked={stacked} />}
              {g.trio.length > 0 && <StepForm step="company" fields={g.trio} uploadCopy={uploadCopy} model={model} stacked={stacked} trio />}
            </div>
          )}
        </div>
      ))}
      {view.uploads.length > 0 && (
        <div className={styles.part}>
          {view.uploadsHint && <p className={styles.subline}>{view.uploadsHint}</p>}
          <div className={styles.uploads} data-stacked={stacked || undefined}>
            {view.uploads.map(upload)}
          </div>
        </div>
      )}
    </div>
  );
}
