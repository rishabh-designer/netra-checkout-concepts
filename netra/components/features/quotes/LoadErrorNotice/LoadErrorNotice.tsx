"use client";

import { Button } from "@netra/components/ui/Button";
import styles from "./LoadErrorNotice.module.css";

export interface LoadErrorNoticeProps {
  message: string;
  retryLabel: string;
  onRetry: () => void;
}

/** Error message with a retry button, shown when the quotes fail to load. */
export function LoadErrorNotice({ message, retryLabel, onRetry }: LoadErrorNoticeProps) {
  return (
    <div className={styles.notice} role="alert">
      <p className={styles.message}>{message}</p>
      <Button tone="outline" onClick={onRetry}>
        {retryLabel}
      </Button>
    </div>
  );
}
