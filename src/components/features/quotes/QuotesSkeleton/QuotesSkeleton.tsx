import { Fragment } from "react";
import { Skeleton } from "@/components/ui/Skeleton";
import styles from "./QuotesSkeleton.module.css";

export interface QuotesSkeletonProps {
  /** Number of cards to mirror (incl. Case B's ghost card). */
  cardCount: number;
  /** Your Details folded shut (the stacked page and phones only): just its
   *  tab strip. Wide screens always show the full column, as the panel. */
  collapsed?: boolean;
  /** Scored cases (A, B) open on the Score tab; unscored ones (Case C, no
   *  records) open on Profile, as DetailsPanel's tab order. */
  scored?: boolean;
  /** Profile's label/value rows (Your Details). */
  rowCount?: number;
  /** Lines per Score list group (content.detailsPanel.score.listLength). */
  listLength?: number;
  /** Your Details' tab strip. Off (a product without the Score tab, as
   *  Workmen's Compensation): Profile alone, no strip, never folded, and
   *  on phones in the page's flow rather than a dock (as DetailsPanel). */
  tabs?: boolean;
  /** The Ask Netra box under the title (off: a product without the chat). */
  assist?: boolean;
}

/** Stagger step (ms) — each block draws in and shimmers a beat after the last. */
const STEP = 40;
const MAX_DELAY = 640;
const d = (n: number) => Math.min(n * STEP, MAX_DELAY);

/**
 * QuotesSkeleton — the Quotes body while results "load", shaped like the
 * real page (QuotesView .swap): DetailsPanel (320) | QuotesFeed.
 * The panel: its card shell, the segmented tab strip, then the Score tab
 * the scored cases open on (the banner's title, copy and meter, the badge,
 * the key-lines list: its title, then Coverages and Exclusions, each a
 * heading over listLength lines), or the Profile tab the unscored ones open
 * on (the head with its Edit pill, then rowCount label/value pairs).
 * The feed: its top section (title over Ask Netra on the left, breadcrumb over Need Help on the right, the ikkat rule), the
 * controls row and QuoteCard shells in the feed's grid. The 1 / 2 / 3-up
 * choice is made in CSS (container queries on the feed's width), so the
 * grid is right from the first server paint.
 * Stacked (≤1100) the panel runs full width over the feed, folded to its tab
 * strip and chevron; on phones (≤999) it floats as the bottom dock and the
 * controls become the one-line bar (Immediate switch | Sort & Filter).
 * Blocks stagger in top-left → bottom-right and the shimmer cascades.
 * Usage: <QuotesSkeleton cardCount={7} scored listLength={6} rowCount={11} collapsed={false} />
 */
export function QuotesSkeleton({ cardCount, collapsed = false, scored = true, rowCount = 11, listLength = 6, tabs = true, assist = true }: QuotesSkeletonProps) {
  return (
    <div
      className={styles.body}
      data-collapsed={(tabs && collapsed) || undefined}
      data-profile-only={!tabs || undefined}
      role="status"
      aria-label="Loading your quotes"
    >
      {/* DetailsPanel: the tab strip over the chosen tab. */}
      <aside className={styles.rail}>
        {/* The segmented control (Score | Profile); the accordion's chevron
            on the stacked page. None for Profile alone. */}
        {tabs && (
          <div className={styles.tabBar}>
            <Skeleton height={42} delay={d(0)} className={styles.tabs} />
            <span className={styles.chevron}>
              <Skeleton variant="rounded" width={16} height={16} delay={d(1)} />
            </span>
          </div>
        )}
        {scored && tabs ? (
          /* The Score tab: the banner's title, copy and meter, then the
             badge, a rule and the key-lines list. */
          <div className={styles.pane}>
            <Skeleton width="72%" delay={d(1)} className={styles.paneTitle} />
            <div className={styles.lines}>
              <Skeleton width="100%" height={12} delay={d(2)} />
              <Skeleton width="92%" height={12} delay={d(2) + 20} />
              <Skeleton width="56%" height={12} delay={d(2) + 40} />
            </div>
            <Skeleton height={4} delay={d(3)} className={styles.meter} />
            <div className={styles.badge}>
              <Skeleton variant="circular" width={149} height={149} delay={d(4)} />
              <Skeleton width={120} height={12} delay={d(5)} />
            </div>
            {/* ScoreList: the serif title, then Coverages and Exclusions,
                each a heading over its lines. */}
            <div className={styles.list}>
              <Skeleton width="64%" delay={d(6)} className={styles.listTitle} />
              {[0, 1].map((g) => (
                <Fragment key={g}>
                  <Skeleton width={g ? 80 : 88} delay={d(7 + g * (listLength + 1))} className={styles.listGroup} />
                  <div className={styles.items}>
                    {Array.from({ length: listLength }, (_, i) => (
                      <Skeleton key={i} width={i % 3 === 1 ? "56%" : "84%"} delay={d(8 + g * (listLength + 1) + i)} className={styles.item} />
                    ))}
                  </div>
                </Fragment>
              ))}
            </div>
          </div>
        ) : (
          /* The Profile tab: Your Details' head (title + Edit pill), then
             the label/value rows. */
          <div className={styles.profile}>
            <div className={styles.profileHead}>
              <Skeleton width={96} delay={d(1)} className={styles.profileTitle} />
              <Skeleton width={84} delay={d(1) + 20} className={styles.editPill} />
            </div>
            <div className={styles.rows}>
              {Array.from({ length: rowCount }, (_, i) => (
                <div key={i} className={styles.row}>
                  <Skeleton width={i % 2 ? 72 : 96} delay={d(2 + i)} className={styles.rowLabel} />
                  <Skeleton width={i % 3 === 1 ? "48%" : "68%"} delay={d(2 + i) + 20} className={styles.rowValue} />
                </div>
              ))}
            </div>
          </div>
        )}
      </aside>

      {/* QuotesFeed: top section, controls, grid */}
      <div className={styles.feed}>
        <div className={styles.top}>
          <div className={styles.topRow}>
            {/* The title, then the Ask Netra box; the breadcrumb over Need Help. */}
            <div className={styles.heading} data-bare={!assist || undefined}>
              <Skeleton width={446} delay={d(1)} className={styles.titleBar} />
              {assist && <Skeleton variant="rounded" delay={d(2)} className={styles.ask} />}
            </div>
            <div className={styles.aside}>
              <Skeleton width={236} height={10} delay={d(1)} className={styles.crumbBar} />
              <Skeleton variant="rounded" height={116} delay={d(3)} className={styles.help} />
            </div>
          </div>
          <Skeleton height={4} delay={d(4)} className={styles.rule} />
        </div>
        {/* FeedControls row: Filtering and Sorting left, the switch box right. */}
        <div className={styles.controls}>
          <div className={styles.fields}>
            <Skeleton width={200} height={32} delay={d(5)} className={styles.field} />
            <Skeleton width={180} height={32} delay={d(5) + 20} className={styles.field} />
          </div>
          <Skeleton width={200} height={32} delay={d(6)} className={styles.toggle} />
        </div>
        {/* Phones' controls bar (FeedControls ≤760): switch | Sort & Filter. */}
        <div className={styles.mobileBar}>
          <Skeleton width={190} height={16} delay={d(5)} />
          <Skeleton width={96} delay={d(5) + 20} className={styles.sheetBar} />
        </div>
        <div className={styles.stack}>
          {Array.from({ length: cardCount }, (_, i) => {
            const base = d(7) + i * 80;
            return (
              <div key={i} className={styles.card}>
                {/* As QuoteCard: the corner tag (Coverage Match), the logo,
                    the two-line name, then features & compare, the rule,
                    Sum Insured & price. */}
                <Skeleton width={140} height={27} delay={base + 10} className={styles.cardTag} />
                <div className={styles.cardHead}>
                  <Skeleton variant="rounded" width={56} height={32} delay={base} />
                  <div className={styles.cardName}>
                    <Skeleton width="58%" height={14} delay={base + 20} />
                    <Skeleton width="42%" height={14} delay={base + 40} />
                  </div>
                </div>
                <Skeleton variant="rounded" height={38} delay={base + 60} className={styles.full} />
                <Skeleton height={2} delay={base + 80} className={styles.cardRule} />
                <Skeleton height={51} delay={base + 100} className={styles.cardBar} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
