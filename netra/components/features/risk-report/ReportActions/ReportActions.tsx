"use client";

import { RISK_REPORT_COPY } from "@netra/lib/dno/copy";
import { DownloadIcon } from "@netra/components/icons/DownloadIcon";
import styles from "./ReportActions.module.css";

export interface ReportActionsProps {
  /** The saved file's name, without ".pdf". */
  fileName: string;
}

/**
 * The report viewer's floating dock, bottom right. Download is the browser's Save as PDF of the pages as they look
 * here (the viewer's print styles). The prototype's Send to Inbox and Send to WhatsApp wait for an API that can send
 * the report.
 */
export function ReportActions({ fileName }: ReportActionsProps) {
  const download = () => {
    // The browser names the PDF after the page title.
    const title = document.title;
    const restore = () => {
      document.title = title;
      window.removeEventListener("afterprint", restore);
    };
    window.addEventListener("afterprint", restore);
    document.title = fileName;
    window.print();
  };

  return (
    <nav className={styles.dock} aria-label={RISK_REPORT_COPY.actionsLabel}>
      <button type="button" className={styles.action} data-primary onClick={download}>
        <DownloadIcon size={14} />
        {RISK_REPORT_COPY.download}
      </button>
    </nav>
  );
}
