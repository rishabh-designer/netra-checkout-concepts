"use client";

import { scoreWord } from "@netra/lib/score-band";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion } from "framer-motion";
import type { DetailsPanelContent } from "@netra/types/quotesPage";
import { NoRecordsBanner, UpgradeBanner, type UpgradeStage } from "../UpgradeBanner";
import { RiskScoreBadge, ScoreList, Tick } from "../RiskScore";
import styles from "./DetailsPanel.module.css";
import { Chevron } from "@netra/components/icons/Chevron";
import { EASE_OUT } from "@netra/lib/motion";
import { useAtMost } from "@netra/lib/media";
import { SCRIM } from "@netra/components/ui/SideDrawer";
import { usePageScrollLock } from "@netra/lib/dialog";
import { FileTextIcon } from "@netra/components/icons/FileTextIcon";
import { UserIcon } from "@netra/components/icons/UserIcon";

type Tab = "score" | "profile";
/** Tab order for scored cases (A, B). */
const TABS: Tab[] = ["score", "profile"];
/** Without a score, Profile comes first. */
const TABS_UNSCORED: Tab[] = ["profile", "score"];
const TAB_ICON: Record<Tab, ReactNode> = {
  score: <FileTextIcon size={14} />,
  profile: <UserIcon size={14} />,
};

export interface DetailsPanelProps {
  content: DetailsPanelContent;
  onEdit?: () => void;
  /** Accordion collapsed state (smaller screens). */
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  /** "verifying" (a timed count) -> "upgraded". */
  stage?: UpgradeStage;
  onVerified?: () => void;
  /** Resume the count from this percent instead of the start. */
  verifyFrom?: number;
  /** Not scored (no public records, or an assisted journey): no count and no score. */
  noRecords?: boolean;
  companyName?: string;
  /** The key coverages and exclusions for the Score tab. */
  scoreLists?: { coverages: string[]; exclusions: string[] };
  /** The business's score; the badge reads `score.unscored` without one. */
  scoreValue?: string;
  /** Shows the upgraded banner's title button (View Risk Report) when set. */
  onTitleCta?: () => void;
  /** The Score | Profile tab strip (default on). Off, for a product without Netra: Profile alone, with no strip,
   *  never folded and, on phones, in the page's flow rather than a dock. */
  tabs?: boolean;
}

/** Quotes page left column with Score and Profile tabs. Collapses to an accordion on smaller screens. */
export function DetailsPanel({ content, onEdit, collapsed, onToggleCollapse, stage = "pending", onVerified, noRecords = false, verifyFrom, companyName, scoreLists, scoreValue, onTitleCta, tabs: tabStrip = true }: DetailsPanelProps) {
  const accordion = useAtMost("stack") && tabStrip;
  const dock = useAtMost("mobile") && tabStrip;
  const baseId = useId();
  const tabs: Tab[] = !tabStrip ? ["profile"] : noRecords ? TABS_UNSCORED : TABS;
  const [tab, setTab] = useState<Tab>(tabs[0]);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const folded = accordion && collapsed;
  // Count accordion opens so the upgraded banner replays its reveal each time.
  const [prevCollapsed, setPrevCollapsed] = useState(collapsed);
  const [openCount, setOpenCount] = useState(0);
  if (collapsed !== prevCollapsed) {
    setPrevCollapsed(collapsed);
    if (accordion && !collapsed) setOpenCount((n) => n + 1);
  }
  const reduced = useReducedMotion();
  const start = Math.max(0, Math.min(100, content.upgrade.percent));
  const progress = useMotionValue(stage === "upgraded" ? 100 : stage === "verifying" && verifyFrom !== undefined ? verifyFrom : start);
  // Already upgraded on load (e.g. a reload): skip the badge animation.
  const [arrivedUpgraded] = useState(stage === "upgraded");

  // On reset, animate the count back to the starting percent.
  useEffect(() => {
    if (stage !== "pending" || progress.get() === start) return;
    const controls = animate(progress, start, { duration: reduced ? 0.01 : 0.7, ease: EASE_OUT });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  useEffect(() => {
    if (stage !== "verifying") return;
    let done = false;
    // Simulated count with stalls near 70% and 90%; a resumed count runs only the last stretch.
    const resumed = verifyFrom !== undefined;
    const controls = animate(progress, reduced ? 100 : resumed ? [verifyFrom, 91, 100] : [start, 68, 71, 89, 91, 100], {
      duration: reduced ? 0.01 : resumed ? 0.85 : 2.8,
      times: reduced ? undefined : resumed ? [0, 0.4, 1] : [0, 0.34, 0.5, 0.72, 0.84, 1],
      ease: "easeInOut",
    });
    controls.then(() => {
      if (done) return;
      window.setTimeout(() => !done && onVerified?.(), reduced ? 0 : resumed ? 200 : 450);
    });
    return () => {
      done = true;
      controls.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  // Open mobile dock: lock page scroll; Escape or a scrim tap closes it.
  const sheetOpen = dock && !folded;
  usePageScrollLock(sheetOpen);
  const toggleRef = useRef(onToggleCollapse);
  useEffect(() => {
    toggleRef.current = onToggleCollapse;
  });
  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (e: globalThis.KeyboardEvent) => e.key === "Escape" && toggleRef.current?.();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheetOpen]);

  const choose = (next: Tab) => {
    // Mobile dock: tapping the open tab again closes it.
    if (dock && !folded && next === tab) {
      onToggleCollapse?.();
      return;
    }
    setTab(next);
    if (folded) onToggleCollapse?.();
  };
  const onTabKey = (e: KeyboardEvent) => {
    const i = tabs.indexOf(tab);
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const n = (i + step + tabs.length) % tabs.length;
    choose(tabs[n]);
    tabRefs.current[n]?.focus();
  };

  const named = (text: string) => text.replace("{company}", companyName || content.companyFallback);
  const scored = !noRecords && !!scoreValue;
  const score = scored ? scoreWord(scoreValue, content.score.bands) : content.score.unscored;
  const n = content.score.listLength;
  const badge = (
    <RiskScoreBadge
      score={score}
      label={content.score.label}
      // No medal for an unscored business.
      medal={scored}
      info={scored ? content.score.info : content.score.mutedInfo}
      muted={!scored}
      still={arrivedUpgraded && !openCount}
    />
  );
  const scoreList =
    scored && scoreLists ? (
        <ScoreList
          title={content.score.listTitle.replace("{count}", String(Math.min(n, scoreLists.coverages.length) + Math.min(n, scoreLists.exclusions.length)))}
          groups={[
            { heading: content.score.listGroups.covered, tone: "covered", items: scoreLists.coverages.slice(0, n) },
            { heading: content.score.listGroups.excluded, tone: "excluded", items: scoreLists.exclusions.slice(0, n) },
          ]}
          delay={0.7}
          still={arrivedUpgraded && !openCount}
        />
    ) : undefined;

  const pane = (key: Tab) =>
    tabStrip
      ? {
          id: `${baseId}-panel-${key}`,
          role: "tabpanel",
          "aria-labelledby": `${baseId}-tab-${key}`,
          hidden: tab !== key || folded,
        }
      : { hidden: tab !== key };

  return (
    <>
    <AnimatePresence>
      {sheetOpen && (
        <motion.div
          key="scrim"
          className={styles.scrim}
          aria-hidden
          initial={SCRIM.hidden}
          animate={SCRIM.shown}
          exit={SCRIM.hidden}
          transition={{ duration: reduced ? 0 : 0.3, ease: EASE_OUT }}
          onClick={onToggleCollapse}
        />
      )}
    </AnimatePresence>
    <aside className={styles.panel} data-collapsed={folded || undefined} data-profile-only={!tabStrip || undefined}>
      {tabStrip && (
      <div className={styles.tabBar}>
        <div className={styles.tabs} role="tablist" aria-label={content.title} onKeyDown={onTabKey}>
          {tabs.map((key, i) => (
            <button
              key={key}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${key}`}
              aria-selected={tab === key}
              aria-controls={`${baseId}-panel-${key}`}
              tabIndex={tab === key ? 0 : -1}
              className={styles.tab}
              onClick={() => choose(key)}
            >
              {tab === key && !folded && (
                <motion.span layoutId={`${baseId}-ink`} className={styles.ink} transition={{ duration: reduced ? 0 : 0.3, ease: EASE_OUT }} />
              )}
              <span className={styles.tabLabel}>
                <span className={styles.tabIcon} aria-hidden>{TAB_ICON[key]}</span>
                {content.tabs[key]}
                {dock && !folded && tab === key && (
                  <svg className={styles.tabClose} viewBox="0 0 12 12" width="12" height="12" fill="none" aria-hidden>
                    <path d="m3 3 6 6M9 3 3 9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                  </svg>
                )}
              </span>
            </button>
          ))}
        </div>
        {/* The mobile dock toggles from its tabs instead. */}
        {accordion && !dock && (
          <button
            type="button"
            className={styles.collapse}
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand details" : "Collapse details"}
            aria-expanded={!collapsed}
          >
            <Chevron style={{ transform: collapsed ? undefined : "rotate(180deg)", transition: "transform 0.3s ease" }} />
          </button>
        )}
      </div>
      )}

      {tabStrip && (
      <div className={styles.pane} {...pane("score")}>
        {noRecords ? (
          <NoRecordsBanner content={{ ...content.noRecords, body: named(content.noRecords.body) }} />
        ) : (
          <UpgradeBanner
            stage={stage}
            content={{ ...content.upgrade, body: named(content.upgrade.body) }}
            upgraded={{ ...content.upgraded, body: named(content.upgraded.body) }}
            notify={onTitleCta && content.upgraded.titleCtaLabel ? { label: content.upgraded.titleCtaLabel, onClick: onTitleCta } : undefined}
            progress={progress}
            replayKey={accordion ? openCount : undefined}
          >
            {badge}
            {scoreList}
          </UpgradeBanner>
        )}
      </div>
      )}

      <div className={styles.pane} {...pane("profile")}>
        <div className={styles.details}>
          <div className={styles.head}>
            <h2 className={styles.title}>{content.title}</h2>
            <button type="button" className={styles.edit} onClick={onEdit}>
              {content.editLabel}
            </button>
          </div>
          <dl className={styles.rows}>
            {companyName && (
              <div className={styles.row}>
                <dt className={styles.label}>{content.legalNameLabel}</dt>
                <dd className={`${styles.value} ${styles.company}`}>
                  {companyName}
                  {!noRecords && (
                    <span className={styles.verified} role="img" aria-label={content.legalNameVerified} data-tooltip={content.legalNameVerified}>
                      <Tick size={12} />
                    </span>
                  )}
                </dd>
              </div>
            )}
            {content.rows.map((row) => {
              return (
                <div key={row.label} className={styles.row}>
                  <dt className={styles.label}>{row.label}</dt>
                  <dd className={styles.value}>{row.value}</dd>
                </div>
              );
            })}
          </dl>
        </div>
      </div>
    </aside>
    </>
  );
}
