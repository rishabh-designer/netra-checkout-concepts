"use client";

import { useId, useRef, useState, type DragEvent, type ReactNode } from "react";
import { netraImage } from "@netra/lib/images";
import styles from "./UploadField.module.css";

type UploadState = "default" | "success" | "failure" | "disabled" | "busy";

export interface UploadFieldCopy {
  hint: string;
  successTitle: string;
  successBody: string;
  failureTitle: string;
  /** `{file}` is the file name, `{size}` the limit. */
  tooLarge: string;
  /** `{file}` is the file name, `{types}` the allowed types. */
  wrongType: string;
  cancelLabel: string;
  retryLabel: string;
  disabledTitle: string;
  disabledBody: string;
  busyTitle: string;
}

export interface UploadFieldProps {
  label: string;
  /** Default-state title ("Upload Company GST"). */
  title: string;
  mandatory?: boolean;
  /** Name of the uploaded file, or "" when there is none. */
  fileName: string;
  /** A file that passed the type and size checks. */
  onFile: (file: File) => void;
  copy: UploadFieldCopy;
  disabled?: boolean;
  /** Uploading (and reading) the file. */
  busy?: boolean;
  /** Allowed extensions, e.g. [".pdf"]. */
  extensions?: string[];
  maxBytes?: number;
  /** The default state's line under the title, in place of `copy.hint`. */
  hint?: string;
}

const ART: Record<UploadState, string> = {
  default: netraImage("media/upload/default.webp"),
  success: netraImage("media/upload/success.webp"),
  failure: netraImage("media/upload/failure.webp"),
  disabled: netraImage("media/upload/disabled.webp"),
  busy: netraImage("media/upload/default.webp"),
};

/** Renders `{file}` in a template with the file name emphasised. */
function withFile(template: string, file: string, className: string): ReactNode {
  const [before, after = ""] = template.split("{file}");
  return (
    <>
      {before}
      <span className={className}>{file}</span>
      {after}
    </>
  );
}

const EXTENSIONS = [".pdf", ".png", ".jpg", ".jpeg", ".webp"];

/**
 * Upload drop zone (the prototype's UploadField): a picked or dropped file is checked
 * (type and size) and handed to `onFile`; the parent uploads it and passes back its name.
 */
export function UploadField({ label, title, mandatory, fileName, onFile, copy, disabled, busy = false, extensions = EXTENSIONS, maxBytes = 5 * 1024 * 1024, hint }: UploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const id = useId();
  const [failure, setFailure] = useState<{ file: string; reason: string } | null>(null);
  const [dragging, setDragging] = useState(false);

  const state: UploadState = disabled ? "disabled" : busy ? "busy" : fileName ? "success" : failure ? "failure" : "default";

  const take = (file: File | undefined) => {
    if (!file) return;
    const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    if (!extensions.includes(ext)) {
      setFailure({ file: file.name, reason: copy.wrongType.replace("{types}", extensions.join(", ").toUpperCase()) });
    } else if (file.size > maxBytes) {
      setFailure({ file: file.name, reason: copy.tooLarge.replace("{size}", `${Math.round(maxBytes / 1024 / 1024)}MB`) });
    } else {
      setFailure(null);
      onFile(file);
    }
  };

  const browse = () => {
    if (state === "disabled" || state === "busy") return;
    if (inputRef.current) inputRef.current.value = "";
    inputRef.current?.click();
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (state !== "disabled" && state !== "busy") take(e.dataTransfer.files[0]);
  };

  const pickable = state === "default";

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        {label}
        {mandatory && state !== "disabled" && <span className={styles.req}>*</span>}
      </label>
      <div className={styles.wrap}>
        <div
          className={styles.zone}
          data-state={state === "busy" ? "default" : state}
          data-dragging={dragging || undefined}
          aria-busy={busy || undefined}
          role={pickable ? "button" : undefined}
          tabIndex={pickable ? 0 : undefined}
          aria-label={pickable ? `${title}. ${hint ?? copy.hint}` : undefined}
          onClick={pickable ? browse : undefined}
          onKeyDown={pickable ? (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), browse()) : undefined}
          onDragOver={(e) => {
            if (state === "disabled" || state === "busy") return;
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
        >
          <img src={ART[state]} alt="" aria-hidden className={styles.art} />
          <div className={styles.text} aria-live="polite">
            <p className={styles.title}>
              {(state === "default" || state === "disabled") && (
                <img
                  src={netraImage(state === "disabled" ? "media/upload/glyph-disabled.svg" : "media/upload/glyph.svg")}
                  alt=""
                  aria-hidden
                  className={styles.glyph}
                />
              )}
              {state === "default" && title}
              {state === "busy" && copy.busyTitle}
              {state === "success" && copy.successTitle}
              {state === "failure" && copy.failureTitle}
              {state === "disabled" && copy.disabledTitle}
            </p>
            <p className={styles.sub} data-tooltip-overflow>
              {state === "default" && (hint ?? copy.hint)}
              {state === "success" && withFile(copy.successBody, fileName, styles.fileOk)}
              {state === "failure" && failure && withFile(failure.reason, failure.file, styles.fileBad)}
              {state === "disabled" && copy.disabledBody}
            </p>
          </div>
          {(state === "success" || state === "failure") && (
            <button type="button" className={styles.again} onClick={browse}>
              {state === "success" ? copy.cancelLabel : copy.retryLabel}
            </button>
          )}
        </div>
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={extensions.join(",")}
          className={styles.input}
          disabled={state === "disabled" || state === "busy"}
          tabIndex={-1}
          onChange={(e) => take(e.target.files?.[0])}
        />
      </div>
    </div>
  );
}
