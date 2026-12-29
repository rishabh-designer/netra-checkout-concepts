"use client";

import { useEffect, useState } from "react";
import { SideDrawer } from "@netra/components/ui/SideDrawer";
import { Button } from "@netra/components/ui/Button";
import { DnoError, downloadReportPdf, getReport } from "@netra/lib/dno/api";
import { DNO_COPY } from "@netra/lib/dno/copy";
import type { ClientReport } from "@netra/lib/dno/types";
import styles from "./DnoPanels.module.css";

export interface DnoReportDrawerProps {
  open: boolean;
  onClose: () => void;
  journeyId: string;
}

type State = { kind: "loading" } | { kind: "error"; pending: boolean } | { kind: "ready"; report: ClientReport };

/** Drawer showing the D&O company report, or the assisted message when there is none. */
export function DnoReportDrawer({ open, onClose, journeyId }: DnoReportDrawerProps) {
  const [state, setState] = useState<State>({ kind: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [pdf, setPdf] = useState<"idle" | "busy" | "failed">("idle");
  const c = DNO_COPY.report;
  const download = () => {
    setPdf("busy");
    downloadReportPdf(journeyId).then(
      () => setPdf("idle"),
      () => setPdf("failed"),
    );
  };

  useEffect(() => {
    if (!open) return;
    let current = true;
    setState({ kind: "loading" });
    getReport(journeyId)
      .then((report) => current && setState({ kind: "ready", report }))
      .catch((e) => current && setState({ kind: "error", pending: e instanceof DnoError && e.code === "report_pending" }));
    return () => {
      current = false;
    };
  }, [open, journeyId, attempt]);

  const report = state.kind === "ready" ? state.report : null;
  const assisted = !!report && "message" in report;

  return (
    <SideDrawer open={open} onClose={onClose} title={c.title} closeLabel={c.close} width={480} headGap={16} sheetOnMobile>
      <div className={styles.scroll}>
        {state.kind === "loading" && <p className={styles.muted}>{c.loading}</p>}
        {state.kind === "error" && (
          <div className={styles.stack}>
            <p className={state.pending ? styles.muted : styles.error}>{state.pending ? c.pending : c.error}</p>
            <Button tone="outline" onClick={() => setAttempt((n) => n + 1)}>
              {DNO_COPY.quotes.retry}
            </Button>
          </div>
        )}
        {assisted && (
          <div className={styles.notice}>
            <p className={styles.noticeTitle}>{DNO_COPY.assistedTitle}</p>
            <p className={styles.noticeBody}>{DNO_COPY.assistedMessage}</p>
          </div>
        )}
        {report && !("message" in report) && (
          <div className={styles.stack}>
            <div className={styles.tier}>
              <span className={styles.tierLabel}>{c.healthLabel}</span>
              <span className={styles.tierValue}>{report.healthTier}</span>
            </div>
            <h3 className={styles.company}>{report.company.name}</h3>
            <dl className={styles.facts}>
              {report.company.incorporationYear !== null && (
                <>
                  <dt>{c.incorporated}</dt>
                  <dd>{report.company.incorporationYear}</dd>
                </>
              )}
              {report.company.registeredState && (
                <>
                  <dt>{c.state}</dt>
                  <dd>{report.company.registeredState}</dd>
                </>
              )}
              {report.company.companyType && (
                <>
                  <dt>{c.companyType}</dt>
                  <dd>{report.company.companyType}</dd>
                </>
              )}
              {report.company.typeOfBusiness && (
                <>
                  <dt>{c.business}</dt>
                  <dd>{report.company.typeOfBusiness}</dd>
                </>
              )}
            </dl>
            {report.highlights.length > 0 && (
              <section>
                <h3 className={styles.heading}>{c.highlights}</h3>
                <ul className={styles.highlights}>
                  {report.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </section>
            )}
            {report.hasPdf && (
              <>
                <Button tone="outline" onClick={download} disabled={pdf === "busy"}>
                  {pdf === "busy" ? c.downloading : c.download}
                </Button>
                {pdf === "failed" && <p className={styles.error}>{c.downloadError}</p>}
              </>
            )}
          </div>
        )}
      </div>
    </SideDrawer>
  );
}
