import { Skeleton } from "@/components/ui/Skeleton";
import styles from "./SuccessSkeleton.module.css";

export interface SuccessSkeletonProps {
  /** Screen-reader note ("Confirming your payment"). */
  label: string;
  /** The mandate was given at checkout (Case A): four journey pills (no Due
   *  Diligence), Up Next in the greeting card, and a first timeline row with
   *  no copy. Otherwise five pills, no Up Next, and the mandate's copy. */
  signed?: boolean;
}

/* Blocks draw in reading order, 40ms apart; the side column runs alongside. */
const T = 40;

/* Pill widths in em of the pill's own type (it scales with the row on
   phones): each label plus the pill's 2.4em of mark, gap and padding. */
const PILLS_SIGNED = ["6.4em", "5.05em", "5.9em", "9em"];
const PILLS_UNSIGNED = ["6.4em", "5.05em", "5.9em", "8.1em", "9em"];

/* The open disclaimer's paragraphs (the contextual line, then the four legal
   ones from the mock): lines at full width / stacked (≤1100) / phones (≤700). */
const DISCLAIMER_LINES: [number, number, number][] = [
  [1, 2, 3],
  [2, 3, 5],
  [1, 2, 3],
  [1, 1, 2],
  [2, 3, 5],
];

/**
 * SuccessSkeleton — the success page's loading state, block for block with
 * SuccessView. Wide: the journey column (the pills, the greeting card with
 * the headline, three stats, Case A's Up Next and the badge on the right,
 * then the two timeline rows side by side) beside the side column (the paid
 * Purchase Summary, then the Relationship Manager as its own card); under
 * both, the ikkat rule, the three suggestion cards and the disclaimer, open
 * (its row, then the paragraphs, more lines as the page narrows).
 * Stacked (≤1100): pills, greeting card (badge first on phones), summary,
 * RM card, timeline, then the rest. Grey blocks only; each fades up and
 * shimmers on its own stagger, so the page reads as one wave.
 * Usage: <SuccessSkeleton label="Confirming your payment" signed />
 */
export function SuccessSkeleton({ label, signed = false }: SuccessSkeletonProps) {
  let i = 0;
  const next = () => i++ * T;
  // The side column keeps its own clock, starting a beat in.
  let j = 3;
  const side = () => j++ * T;
  const pills = signed ? PILLS_SIGNED : PILLS_UNSIGNED;
  // The timeline: the action now, then the policy copy (greyed, later).
  const rows = [
    { label: 76, title: signed ? 220 : 180, copy: !signed, action: signed ? 206 : 168 },
    { label: 128, title: 156, copy: false, action: 149 },
  ];

  return (
    <div className={styles.wrap} role="status" aria-label={label}>
      <div className={styles.fold}>
        <div className={styles.main}>
          {/* The journey's pills. */}
          <div className={styles.pills}>
            {pills.map((w, k) => (
              <Skeleton key={k} variant="rectangular" width={w} delay={next()} className={styles.pill} />
            ))}
          </div>

          {/* Greeting card: headline, stats, Up Next; the badge on the right
              (first, on phones). */}
          <div className={styles.hello}>
            <div className={styles.helloText}>
              <div className={styles.headline}>
                <Skeleton variant="rectangular" width={420} delay={next()} />
                <Skeleton variant="rectangular" width="64%" delay={next()} className={styles.phoneOnly} />
              </div>
              <div className={styles.stats}>
                {[0, 1, 2].map((k) => (
                  <div key={k} className={styles.stat}>
                    <Skeleton variant="rectangular" width={96} delay={next()} className={styles.statLabel} />
                    <Skeleton variant="rectangular" width={80} delay={i * T - 20} className={styles.statValue} />
                  </div>
                ))}
              </div>
              {signed && (
                <div className={styles.upNext}>
                  <Skeleton variant="rectangular" width="100%" delay={next()} />
                  <Skeleton variant="rectangular" width="62%" delay={next()} />
                  <Skeleton variant="rectangular" width="48%" delay={next()} className={styles.phoneOnly} />
                </div>
              )}
            </div>
            <div className={styles.badgeBox}>
              <Skeleton variant="circular" delay={next()} className={styles.badge} />
            </div>
          </div>

          {/* What comes next: label, then title (and copy) and the action
              beside the dashed rail. */}
          <div className={styles.timeline}>
            {rows.map((r, k) => (
              <div key={k} className={styles.step}>
                <div className={styles.stepLabel}>
                  <Skeleton variant="rectangular" width={r.label} delay={next()} />
                </div>
                <div className={styles.stepRow}>
                  <span className={styles.rail} aria-hidden />
                  <div className={styles.stepBody}>
                    <div className={styles.stepTitle}>
                      <Skeleton variant="rectangular" width={r.title} delay={next()} />
                    </div>
                    {r.copy && (
                      <div className={styles.stepCopy}>
                        <Skeleton variant="rectangular" width="100%" delay={next()} />
                        <Skeleton variant="rectangular" width="70%" delay={next()} />
                        <Skeleton variant="rectangular" width="40%" delay={next()} className={styles.phoneOnly} />
                      </div>
                    )}
                    <div className={styles.stepActions}>
                      <Skeleton variant="rectangular" width={r.action} delay={next()} className={styles.button} />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Side column: the paid summary, then the RM card under it. */}
        <div className={styles.side}>
          <div className={styles.sideStack}>
            <div className={styles.summary}>
              <div className={styles.summaryHead}>
                <div className={styles.summaryHeading}>
                  <div className={styles.summaryTitle}>
                    <Skeleton variant="rectangular" width={136} delay={side()} />
                  </div>
                  <div className={styles.summaryCompany}>
                    <Skeleton variant="rectangular" width={160} delay={side()} />
                  </div>
                </div>
                <Skeleton variant="rectangular" delay={side()} className={styles.chevron} />
              </div>
              <div className={styles.product}>
                <div className={styles.productName}>
                  <Skeleton variant="rectangular" width={170} delay={side()} />
                  <Skeleton variant="rectangular" width={84} delay={side()} />
                </div>
                <Skeleton variant="rectangular" delay={side()} className={styles.productIcon} />
              </div>
              <div className={styles.paid}>
                <div className={styles.paidAmount}>
                  <Skeleton variant="rectangular" width={168} delay={side()} />
                </div>
                <Skeleton variant="rectangular" width={180} delay={side()} className={styles.paidLabel} />
              </div>
            </div>

            <div className={styles.rm}>
              <div className={styles.rmTop}>
                <div className={styles.rmText}>
                  <div className={styles.rmEyebrow}>
                    <Skeleton variant="rectangular" width={184} delay={side()} />
                  </div>
                  <div className={styles.rmName}>
                    <Skeleton variant="rectangular" width={136} delay={side()} />
                  </div>
                </div>
                <Skeleton variant="circular" delay={side()} className={styles.photo} />
              </div>
              <Skeleton variant="rectangular" width={146} delay={side()} className={styles.phone} />
            </div>
          </div>
        </div>
      </div>

      {/* Under both columns: the ikkat rule, then the suggestions. */}
      <div className={styles.more}>
        <div className={styles.rule}>
          <Skeleton variant="rectangular" width="100%" delay={next()} />
        </div>
        <div className={styles.suggest}>
          <div className={styles.suggestHead}>
            <Skeleton variant="rectangular" width={240} delay={next()} className={styles.suggestTitle} />
            <Skeleton variant="circular" delay={next()} className={styles.bot} />
          </div>
          <div className={styles.grid}>
            {[true, false, true].map((tag, k) => (
              <div key={k} className={styles.card}>
                <div className={styles.cardHead}>
                  <div className={styles.cardName}>
                    <Skeleton variant="rectangular" width="72%" delay={next()} />
                  </div>
                  <div className={styles.cardBody}>
                    <Skeleton variant="rectangular" width="100%" delay={i * T} />
                    <Skeleton variant="rectangular" width="58%" delay={i * T} />
                  </div>
                  {tag && <Skeleton variant="rectangular" width={124} delay={i * T} className={styles.tag} />}
                  <Skeleton variant="rectangular" delay={i * T} className={styles.mark} />
                </div>
                <Skeleton variant="rectangular" width="100%" delay={i * T + 20} className={styles.find} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* The disclaimer, open: title, chevron box, hairline, then the
          paragraphs (a line appears only where the real one wraps to it). */}
      <div className={styles.disclaimer}>
        <div className={styles.disclaimerHead}>
          <Skeleton variant="rectangular" width={72} delay={next()} className={styles.disclaimerTitle} />
          <Skeleton variant="rectangular" delay={next()} className={styles.chevron} />
        </div>
        <div className={styles.disclaimerBody}>
          {DISCLAIMER_LINES.map(([wide, mid, phone], k) => {
            const at = next();
            return (
              <div key={k} className={styles.disclaimerPara}>
                {Array.from({ length: phone }, (_, n) => (
                  <Skeleton
                    key={n}
                    variant="rectangular"
                    width={n === phone - 1 ? "56%" : "100%"}
                    delay={at}
                    className={n < wide ? undefined : n < mid ? styles.midOnly : styles.phoneOnly}
                  />
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
