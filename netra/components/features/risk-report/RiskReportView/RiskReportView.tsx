"use client";

import { useEffect, useState, type ReactNode } from "react";
import { DnoError, getReport } from "@netra/lib/dno/api";
import { DNO_COPY, RISK_REPORT_COPY as C } from "@netra/lib/dno/copy";
import type { ClientReport, ReportCoverItem, ReportInsurer } from "@netra/lib/dno/types";
import { RiskScoreBadge } from "@netra/components/features/quotes/RiskScore";
import { FileTextIcon } from "@netra/components/icons/FileTextIcon";
import { BackButton } from "@netra/components/ui/BackButton";
import { Button } from "@netra/components/ui/Button";
import { ReportActions } from "../ReportActions";
import { reportSummary } from "./report-summary";
import styles from "./RiskReportView.module.css";

export interface RiskReportViewProps {
  /** The D&O journey whose report this is. */
  journeyId: string;
  /** Back to Quotes, above the page. */
  quotesHref: string;
  /** For the file name and the cover, when known. */
  company?: string;
  /** The buyer's name, for "Prepared for …". */
  name?: string;
}

type State = { kind: "loading" } | { kind: "ready"; report: ClientReport } | { kind: "error"; pending: boolean };

const longDate = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

/**
 * The company's D&O report in its own tab, as a document viewer: a slim bar with the file name, Back to Quotes
 * above the pages, and the report (from the UW engine's report API) as A4 pages, laid out like the prototype:
 * the cover, figures and summary; every insurer's cover at a glance, the limit and how the report was built; then
 * a page for each insurer. The engine sends no score, checks or risk areas, so those aren't shown. Download (Save as PDF
 * of these pages) floats at the foot. Sending by email or WhatsApp waits for an API, so those actions aren't shown.
 */
export function RiskReportView({ journeyId, quotesHref, company: given, name }: RiskReportViewProps) {
  const [state, setState] = useState<State>({ kind: "loading" });
  const [attempt, setAttempt] = useState(0);
  // Today's date on the client only (the page is built ahead of time).
  const [today, setToday] = useState("");
  useEffect(() => setToday(longDate(new Date())), []);

  useEffect(() => {
    let current = true;
    setState({ kind: "loading" });
    getReport(journeyId)
      .then((report) => current && setState({ kind: "ready", report }))
      .catch((e) => current && setState({ kind: "error", pending: e instanceof DnoError && e.code === "report_pending" }));
    return () => {
      current = false;
    };
  }, [journeyId, attempt]);

  const report = state.kind === "ready" ? state.report : null;
  const full = report && !("message" in report) ? report : null;
  const company = full?.company.name || given || C.fallbackCompany;
  const fill = (t: string) => t.replace("{company}", company).replace("{name}", name?.trim() || C.fallbackName);
  const withLimit = (withIt: string, without: string) => (full?.limit ? withIt.replace("{limit}", full.limit) : without);

  const cover = (
    <section className={styles.cover}>
      <p className={styles.eyebrow}>{C.eyebrow}</p>
      <h1 className={styles.coverTitle}>{C.title}</h1>
      <p className={styles.company}>{company}</p>
      <p className={styles.meta}>
        {fill(C.preparedFor)}
        {today && (
          <>
            <br />
            {C.reportDate.replace("{date}", today)}
          </>
        )}
      </p>
      {full && (
        <div className={styles.medal}>
          <RiskScoreBadge score={full.healthTier} label={DNO_COPY.report.healthLabel} info={C.healthInfo} medal still medalPx={220} />
        </div>
      )}
    </section>
  );

  const disclaimer = <p className={styles.disclaimer}>{C.disclaimer}</p>;

  const pages: ReactNode[] = [];
  if (state.kind === "loading") pages.push(<p className={styles.text}>{DNO_COPY.report.loading}</p>);

  if (state.kind === "error")
    pages.push(
      <>
        {cover}
        <p className={styles.text} role="alert">
          {state.pending ? DNO_COPY.report.pending : DNO_COPY.report.error}
        </p>
        <div>
          <Button tone="outline" onClick={() => setAttempt((n) => n + 1)}>
            {DNO_COPY.quotes.retry}
          </Button>
        </div>
      </>,
    );

  // Not cleared for instant purchase: the API gives only a fixed message, never why.
  if (report && !full)
    pages.push(
      <>
        {cover}
        <section>
          <h2 className={styles.h2}>{DNO_COPY.assistedTitle}</h2>
          <p className={styles.text}>{DNO_COPY.assistedMessage}</p>
        </section>
        {disclaimer}
      </>,
    );

  if (full) {
    const last = full.insurers.length - 1;
    pages.push(
      <>
        {cover}
        {full.figures.length > 0 && (
          <dl className={styles.figures}>
            {full.figures.map((f) => (
              <div key={f.label} className={styles.figure}>
                <dt>{f.label}</dt>
                <dd>{f.value ?? C.unknownFigure}</dd>
              </div>
            ))}
          </dl>
        )}
        <section>
          <h2 className={styles.h2}>{C.summaryTitle}</h2>
          <p className={styles.text}>{reportSummary(full, company)}</p>
        </section>
      </>,
    );
    pages.push(
      <>
        {full.insurers.length > 0 && (
          <section>
            <h2 className={styles.h2}>{C.insurersTitle}</h2>
            <p className={styles.text}>{C.insurersIntro}</p>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">{C.columns.insurer}</th>
                  <th scope="col">{C.columns.covered}</th>
                  <th scope="col">{C.columns.notCovered}</th>
                </tr>
              </thead>
              <tbody>
                {full.insurers.map((i) => (
                  <tr key={i.insurer}>
                    <th scope="row">{i.insurer}</th>
                    <td className={styles.count}>
                      {C.coveredOf.replace("{n}", String(i.covered.length)).replace("{total}", String(i.covered.length + i.notCovered.length))}
                    </td>
                    <td>{i.notCovered.length ? i.notCovered.map((n) => n.label).join(", ") : C.nothingLeftOut}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
        {full.limit && (
          <div className={styles.callout}>
            <span className={styles.calloutLabel}>{C.limitLabel}</span>
            <span className={styles.calloutValue}>{full.limit}</span>
            <span className={styles.calloutNote}>{C.limitNote.replace("{limit}", full.limit)}</span>
          </div>
        )}
        <section>
          <h2 className={styles.h2}>{C.sourcesTitle}</h2>
          <ul className={styles.points}>
            {C.sources.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </section>
        {last < 0 && disclaimer}
      </>,
    );
    full.insurers.forEach((i, n) =>
      pages.push(
        <>
          <InsurerCover insurer={i} intro={withLimit(C.insurerIntro, C.insurerIntroNoLimit).replace("{insurer}", i.insurer)} />
          {n === last && disclaimer}
        </>,
      ),
    );
  }

  const count = pages.length;
  const pageOf = (i: number) => C.pageOf.replace("{i}", String(i + 1)).replace("{n}", String(count));

  return (
    <div className={styles.viewer}>
      <div className={styles.bar}>
        <FileTextIcon size={14} isAnimated={false} />
        <span className={styles.fileName}>{fill(C.fileName)}</span>
        <span className={styles.pages}>{count === 1 ? C.onePage : C.pagesLabel.replace("{n}", String(count))}</span>
      </div>

      <main className={styles.document}>
        <div className={styles.backRow}>
          <BackButton href={quotesHref} tone="neutral" size="md">
            {C.backLabel}
          </BackButton>
        </div>

        {pages.map((body, i) => (
          <article key={i} className={styles.page} aria-label={pageOf(i)}>
            <header className={styles.runningHead}>
              <span>{C.brand}</span>
              <span>{company}</span>
            </header>
            <div className={styles.pageBody}>{body}</div>
            <footer className={styles.runningFoot}>
              <span>{today && C.reportDate.replace("{date}", today)}</span>
              <span>{pageOf(i)}</span>
            </footer>
          </article>
        ))}
      </main>

      {report && <ReportActions fileName={fill(C.fileName).replace(/\.pdf$/, "")} />}
    </div>
  );
}

/** One insurer's page: what it covers, what it leaves out and its deductibles. */
function InsurerCover({ insurer, intro }: { insurer: ReportInsurer; intro: string }) {
  return (
    <section>
      <h2 className={styles.h2}>{insurer.insurer}</h2>
      <p className={styles.text}>{intro}</p>
      <CoverList title={C.covered} items={insurer.covered} />
      <CoverList title={C.notCovered} items={insurer.notCovered.map((c) => (/^not covered$/i.test(c.details.trim()) ? { ...c, details: "" } : c))} />
      {insurer.deductibles && (
        <div className={styles.group}>
          <h3 className={styles.h3}>{C.deductibles}</h3>
          <p className={styles.deductibles}>{insurer.deductibles.replace(/\n\s*\n+/g, "\n")}</p>
        </div>
      )}
    </section>
  );
}

function CoverList({ title, items }: { title: string; items: ReportCoverItem[] }) {
  if (!items.length) return null;
  return (
    <div className={styles.group}>
      <h3 className={styles.h3}>{title}</h3>
      <ul className={styles.items}>
        {items.map((c) => (
          <li key={c.label}>
            <strong>{c.label}</strong>
            {c.details && <span>{c.details.trim().replace(/\s*\n+\s*/g, "; ")}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
