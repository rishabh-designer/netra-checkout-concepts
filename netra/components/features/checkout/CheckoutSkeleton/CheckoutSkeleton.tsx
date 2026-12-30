import type { CSSProperties } from "react";
import { Skeleton } from "@netra/components/ui/Skeleton";
import styles from "./CheckoutSkeleton.module.css";

/** The step form's shape, so the skeleton draws the same fields the step will. */
export type CheckoutSkeletonForm =
  /** Billing: `fields` inputs in the 2-column grid. */
  | { step: "billing"; fields: number }
  /** Verification: a document column per upload (its real label, so the
   *  label wraps as the real one does, over a drop zone and its number), then
   *  the Company grid; `true` marks a full-width (address) field, `trio` sets
   *  the rest three in a row (the standard checkout). */
  | { step: "verification"; uploads: string[]; company: boolean[]; trio?: boolean }
  /** Review: each section's strip over its label/value cells; `true` marks a
   *  full-row (address) cell. */
  | { step: "review"; sections: boolean[][] };

export interface CheckoutSkeletonProps {
  /** Screen-reader note ("Preparing your checkout"). */
  label: string;
  form: CheckoutSkeletonForm;
  /** Stepper columns (the checkout steps plus the final Policy Issuance). */
  stepCount: number;
  /** Index of the current step in the stepper: earlier pills are done, later
   *  ones upcoming (each state sets its pill's label size). */
  current: number;
  /** Stacked layout (useCheckoutMobile): the summary and CTA live in the
   *  footer bar instead of the right panel. */
  mobile: boolean;
  /** The "Buy in Another Person's Name" chip shows beside the section title. */
  otherPerson?: boolean;
  /** The step's consent box over its CTA, by tone: Review's details check
   *  ("review", two summary lines) or Verification's broker mandate ("info",
   *  four); its height follows that copy. None when the step has no consent. */
  consent?: "review" | "info";
  /** The summary's Immediate Purchase pill shows. */
  tag?: boolean;
  /** The summary names the company under its title. */
  company?: boolean;
  /** Mobile footer: a total sits beside the CTA. */
  price?: boolean;
}

/* Blocks draw in reading order, 40ms apart; the summary runs alongside. */
const T = 40;

/* Stepper labels' widths (Billing, Verification, Review, Policy Issuance) in
   Anek Medium at 10 / 12 / 14, measured from the mock copy. The CSS adds the
   pill's own chrome (padding, hairline, glyph, gap) per breakpoint. */
const STEP_LABEL_W: [number, number, number][] = [
  [26, 31, 36],
  [50, 59, 69],
  [31, 37, 43],
  [64, 77, 89],
];
/* Field labels vary a little, so the grid doesn't read as a stamp. */
const LABEL_W = [112, 136, 96, 148, 120, 104];
/* Review cells: label over value. */
const CELL_W = [132, 168, 140, 180, 150, 132];

/**
 * CheckoutSkeleton — checkout's loading state on arrival, block for block with
 * CheckoutView's body (the header stays real, above it): on the left the back
 * chip, the serif title with the stepper's pills and bars beside it (stacked
 * at 1200), the step's notice banner, the section title (and the Another
 * Person chip) over a hairline, the step's fields (Billing's 2-column grid,
 * Verification's drop zones then the Company grid, or Review's strips and
 * label/value cells) and the folded disclaimer row; on the right the lavender
 * panel with the Preparing Checkout line over the Purchase Summary card
 * (title, rule, product name, insurer box, price rows, consent and CTA).
 * Stacked, the panel is gone and a footer bar pins to the foot of the screen
 * instead (Preparing line, rule, consent, total beside the CTA).
 * Usage: <CheckoutSkeleton label="Preparing your checkout" form={{ step: "billing", fields: 4 }} stepCount={4} current={0} mobile={false} />
 */
export function CheckoutSkeleton({ label, form, stepCount, current, mobile, otherPerson, consent, tag, company, price }: CheckoutSkeletonProps) {
  let i = 0;
  const next = () => i++ * T;

  /* A pill's label as StepPill sets it: done and current at 14 (12 compact),
     upcoming at 12 (10 compact); the narrowest phones 10 throughout. */
  const pillVars = (k: number) => {
    const [w10, w12, w14] = STEP_LABEL_W[k % STEP_LABEL_W.length];
    const upcoming = k > current;
    return {
      "--label-w": `${upcoming ? w12 : w14}px`,
      "--label-size": upcoming ? "var(--font-size-75)" : "var(--font-size-100)",
      "--label-w-compact": `${upcoming ? w10 : w12}px`,
      "--label-w-tight": `${w10}px`,
    } as CSSProperties;
  };

  const field = (k: number, full = false) => (
    <div key={k} className={full ? `${styles.field} ${styles.full}` : styles.field}>
      <div className={styles.fieldLabel}>
        <Skeleton width={LABEL_W[k % LABEL_W.length]} height={14} delay={next()} />
      </div>
      <Skeleton variant="rectangular" width="100%" delay={i * T - 20} className={full ? styles.textarea : styles.input} />
      <div className={styles.help} />
    </div>
  );

  const fields =
    form.step === "billing" ? (
      <div className={styles.grid}>{Array.from({ length: form.fields }, (_, k) => field(k))}</div>
    ) : form.step === "verification" ? (
      <div className={styles.parts}>
        <div className={`${styles.grid} ${styles.kyc}`}>
          {form.uploads.map((label, k) => (
            <div key={k} className={styles.kycColumn}>
              <div>
                {/* The upload's real label, set like UploadField's but in grey
                    ink on grey: it wraps exactly where the real one will, at
                    every width, so the drop zone never jumps. */}
                <div className={styles.uploadLabel} aria-hidden style={{ "--sk-delay": `${next()}ms` } as CSSProperties}>
                  <span>
                    <span className={styles.ink}>{label}</span>
                  </span>
                  <span className={styles.ink}>*</span>
                </div>
                <Skeleton variant="rectangular" width="100%" delay={i * T - 20} className={styles.zone} />
              </div>
              {field(k)}
            </div>
          ))}
        </div>
        <div className={styles.part}>
          <div className={styles.partTitle}>
            <Skeleton width={180} height={14} delay={next()} />
          </div>
          <hr className={styles.divider} />
          <div className={form.trio ? `${styles.grid} ${styles.trio}` : styles.grid}>{form.company.map((full, k) => field(k + form.uploads.length, full))}</div>
        </div>
      </div>
    ) : (
      <div className={styles.sections}>
        {form.sections.map((cells, s) => (
          <div key={s} className={styles.reviewSection}>
            <Skeleton variant="rectangular" width="100%" delay={next()} className={styles.strip} />
            <div className={styles.cells}>
              {cells.map((wide, k) => (
                <div key={k} className={wide ? `${styles.cell} ${styles.wide}` : styles.cell}>
                  <Skeleton width={CELL_W[k % CELL_W.length] - 40} height={10} delay={next()} />
                  <Skeleton width={wide ? "60%" : CELL_W[k % CELL_W.length]} height={14} delay={i * T - 20} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );

  return (
    <div className={styles.root} role="status" aria-label={label} data-step={form.step} data-consent={consent}>
      <div className={styles.body}>
        <div className={styles.formPanel}>
          <div className={styles.content}>
            <div className={styles.head}>
              <Skeleton variant="rectangular" width={124} delay={next()} className={styles.back} />
              <div className={styles.titleRow}>
                <Skeleton variant="rectangular" delay={next()} className={styles.title} />
                <div className={styles.stepper}>
                  {Array.from({ length: stepCount }, (_, k) => (
                    <div key={k} className={styles.step} style={pillVars(k)}>
                      <Skeleton variant="rectangular" delay={next()} className={styles.stepPill} />
                      <Skeleton variant="rectangular" width="100%" height={3} delay={i * T - 20} className={styles.track} />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className={styles.card}>
              <Skeleton variant="rectangular" width="100%" delay={next()} className={styles.banner} />
              <div className={styles.cardBody}>
                <div className={styles.section}>
                  <Skeleton width={160} height={14} delay={next()} />
                  {otherPerson && <Skeleton variant="rectangular" width={232} height={30} delay={next()} className={styles.chip} />}
                </div>
                <hr className={styles.divider} />
                {fields}
              </div>
            </div>

            <div className={styles.disclaimer}>
              <Skeleton width={84} height={14} delay={next()} />
              <Skeleton variant="rectangular" delay={i * T} className={styles.iconBox} />
            </div>
          </div>
        </div>

        {!mobile && (
          <div className={styles.summaryPanel}>
            <div className={styles.summaryStack}>
              <Skeleton variant="rectangular" width={150} height={24} delay={2 * T} className={styles.preparing} />
              <div className={styles.summaryColumn}>
                <div className={styles.summary}>
                  <div className={styles.summaryHead}>
                    <div className={styles.heading}>
                      <Skeleton width={150} height={18} delay={3 * T} />
                      {company && (
                        <div className={styles.companyLine}>
                          <Skeleton width={180} height={14} delay={4 * T} />
                        </div>
                      )}
                    </div>
                    {tag && <Skeleton variant="rectangular" width={136} height={24} delay={4 * T} className={styles.pill} />}
                  </div>
                  <Skeleton variant="rectangular" width="100%" height={2} delay={5 * T} />
                  <div className={styles.product}>
                    <Skeleton width={168} height={18} delay={6 * T} />
                    <Skeleton width={120} height={18} delay={6 * T + 20} />
                  </div>
                  <Skeleton variant="rectangular" width="100%" delay={7 * T} className={styles.insurer} />
                  <div className={styles.prices}>
                    <div className={styles.priceTitle}>
                      <Skeleton width={104} height={16} delay={8 * T} />
                    </div>
                    <div className={styles.rows}>
                      {[0, 1, 2].map((k) => (
                        <div key={k} className={k === 2 ? `${styles.row} ${styles.total}` : styles.row}>
                          <Skeleton width={k === 2 ? 84 : 64} height={12} delay={(9 + k) * T} />
                          <Skeleton width={k === 2 ? 88 : 72} height={18} delay={(9 + k) * T + 20} />
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className={styles.summaryFooter}>
                    {consent && <Skeleton variant="rectangular" width="100%" delay={12 * T} className={styles.consent} />}
                    <Skeleton variant="rectangular" width="100%" height={48} delay={13 * T} className={styles.cta} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {mobile && (
        <div className={styles.footer}>
          <div className={styles.toggle}>
            <Skeleton variant="rectangular" width={150} height={24} delay={2 * T} className={styles.preparing} />
            <Skeleton variant="rectangular" delay={3 * T} className={styles.iconBox} />
          </div>
          <hr className={styles.divider} />
          {consent && <Skeleton variant="rectangular" width="100%" delay={4 * T} className={styles.footerConsent} />}
          <div className={styles.actions}>
            {price && (
              <div className={styles.footerTotal}>
                <Skeleton width={72} height={14} delay={5 * T} />
                <Skeleton width={96} height={28} delay={5 * T + 20} />
              </div>
            )}
            <Skeleton variant="rectangular" height={48} delay={6 * T} className={`${styles.cta} ${styles.footerCta}`} />
          </div>
        </div>
      )}
    </div>
  );
}
