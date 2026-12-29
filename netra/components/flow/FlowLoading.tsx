import styles from "./FlowLoading.module.css";

/**
 * Shown on flow pages until we know whether to render the classic or new UI.
 * Uses plain CSS (no design tokens) since it may precede either UI.
 */
export function FlowLoading() {
  return (
    <div className={styles.page} role="status">
      <span className={styles.spinner} aria-hidden />
      <span className={styles.label}>Loading…</span>
    </div>
  );
}
