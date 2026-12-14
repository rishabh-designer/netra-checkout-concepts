"use client";

import type { ReactNode } from "react";
import type { RiskReportContent } from "@/types/riskReport";
import type { MailQuotesContent } from "@/types/quotesPage";
import { useQuoteFlow } from "@/lib/quote-flow";
import { RiskScoreBadge } from "@/components/features/quotes/RiskScore";
import { FileTextIcon } from "@/components/icons/FileTextIcon";
import { BackButton } from "@/components/ui/BackButton";
import { ReportActions } from "../ReportActions";
import styles from "./RiskReportView.module.css";

export interface RiskReportViewProps {
  content: RiskReportContent;
  /** Send to Inbox runs Mail Quotes' email check. */
  mailQuotes: MailQuotesContent;
  /** Back to Quotes, above the first page. */
  quotesHref: string;
}

const TOTAL = 3;

/**
 * RiskReportView — the Customised Risk Report in its own tab, as a document
 * viewer: A4 pages at a viewer's default size, centred with room either
 * side, under a slim bar with the file name; Download, Send to Inbox and
 * Send to WhatsApp float at the foot, to the right. Names come from the flow
 * (the tab opens with it).
 * Back to Quotes sits above the first page, on its left edge.
 * Usage: <RiskReportView content={report} mailQuotes={quotes.mailQuotes} quotesHref="/…/quotes" />
 */
export function RiskReportView({ content, mailQuotes, quotesHref }: RiskReportViewProps) {
  const { result, hydrated } = useQuoteFlow();
  const company = result?.companyName || content.fallbackCompany;
  const name = result?.values["fullName"]?.trim() || content.fallbackName;
  const fill = (t: string) => t.replace("{company}", company).replace("{name}", name);
  const { cover, summary, areas, coverage, method } = content;

  const page = (n: number, children: ReactNode) => (
    <article className={styles.page} aria-label={content.pageOf.replace("{page}", String(n)).replace("{total}", String(TOTAL))}>
      <header className={styles.runningHead}>
        <span>{content.brand}</span>
        <span>{company}</span>
      </header>
      <div className={styles.pageBody}>{children}</div>
      <footer className={styles.runningFoot}>
        <span>{cover.reportId}</span>
        <span>{content.pageOf.replace("{page}", String(n)).replace("{total}", String(TOTAL))}</span>
      </footer>
    </article>
  );

  return (
    <div className={styles.viewer}>
      <div className={styles.bar}>
        <FileTextIcon size={14} />
        <span className={styles.fileName}>{hydrated && fill(content.fileName)}</span>
        <span className={styles.pages}>{content.pagesLabel}</span>
      </div>

      {/* The names come from this tab's stored flow: none drawn till read. */}
      <main className={styles.document} hidden={!hydrated}>
        <div className={styles.backRow}>
          <BackButton href={quotesHref} tone="neutral" size="md">
            {content.backLabel}
          </BackButton>
        </div>
        {page(
          1,
          <>
            <section className={styles.cover}>
              <p className={styles.eyebrow}>{cover.eyebrow}</p>
              <h1 className={styles.coverTitle}>{cover.title}</h1>
              <p className={styles.company}>{company}</p>
              <p className={styles.meta}>
                {fill(cover.preparedFor)}
                <br />
                {cover.reportDate}
              </p>
              <div className={styles.medal}>
                <RiskScoreBadge score="Excellent" label={cover.scoreLabel} info={cover.scoreInfo} medal still medalPx={220} />
              </div>
            </section>
            <dl className={styles.figures}>
              {content.figures.map((f) => (
                <div key={f.label} className={styles.figure}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
            <section>
              <h2 className={styles.h2}>{summary.title}</h2>
              <p className={styles.text}>{fill(summary.body)}</p>
            </section>
          </>,
        )}

        {page(
          2,
          <section>
            <h2 className={styles.h2}>{areas.title}</h2>
            <p className={styles.text}>{areas.intro}</p>
            <table className={styles.table}>
              <thead>
                <tr>
                  {areas.columns.map((c) => (
                    <th key={c}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {areas.rows.map((r) => (
                  <tr key={r.area}>
                    <th scope="row">{r.area}</th>
                    <td>{r.finding}</td>
                    <td>
                      <span className={styles.level} data-level={r.level}>
                        {r.level}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>,
        )}

        {page(
          3,
          <>
            <section>
              <h2 className={styles.h2}>{coverage.title}</h2>
              <p className={styles.text}>{fill(coverage.intro)}</p>
              {coverage.groups.map((g) => (
                <div key={g.label} className={styles.group}>
                  <h3 className={styles.h3}>{g.label}</h3>
                  <ul className={styles.features}>
                    {g.items.map((i) => (
                      <li key={i.name}>
                        <strong>{i.name}</strong>
                        <span>{i.why}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <div className={styles.callout}>
                <span className={styles.calloutLabel}>{coverage.sumInsured.label}</span>
                <span className={styles.calloutValue}>{coverage.sumInsured.value}</span>
                <span className={styles.calloutNote}>{coverage.sumInsured.note}</span>
              </div>
            </section>
            <section>
              <h2 className={styles.h2}>{method.title}</h2>
              <ul className={styles.points}>
                {method.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </section>
            <p className={styles.disclaimer}>{content.disclaimer}</p>
          </>,
        )}
      </main>

      <ReportActions content={content.actions} mailQuotes={mailQuotes} title={cover.title} name={name} />
    </div>
  );
}
