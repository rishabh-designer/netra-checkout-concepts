"use client";

import type { ReactNode } from "react";
import { SideDrawer } from "@netra/components/ui/SideDrawer";
import { CloseButton } from "@netra/components/ui/IconButton";
import { ArrowRight } from "@netra/components/icons/ArrowRight";
import { Cross, Tick } from "../RiskScore";
import styles from "./ScoreIntro.module.css";

export interface ScoreIntroProps {
  open: boolean;
  onClose: () => void;
  title: string;
  body: string;
  badge: ReactNode;
  listTitle: string;
  coverages: string[];
  exclusions: string[];
  hint: string;
  ctaLabel: string;
  closeLabel: string;
}

/** Popup shown to a verified business on arrival: its score and the key coverages and exclusions. */
export function ScoreIntro({ open, onClose, title, body, badge, listTitle, coverages, exclusions, hint, ctaLabel, closeLabel }: ScoreIntroProps) {
  return (
    <SideDrawer open={open} onClose={onClose} title={title} closeLabel={closeLabel} width={910} placement="center" bare className={styles.panel}>
      <div className={styles.modal}>
        <section className={styles.score}>
          <div className={styles.copy}>
            <p className={styles.title}>{title}</p>
            <p className={styles.body}>{body}</p>
          </div>
          <div className={styles.badge}>{badge}</div>
        </section>

        <section className={styles.lines}>
          <div className={styles.section}>
            <div className={styles.head}>
              <h2 className={styles.listTitle}>{listTitle}</h2>
              <CloseButton label={closeLabel} onClick={onClose} className={styles.close} />
            </div>
            <hr className={styles.rule} />
            <div className={styles.columns}>
              <ul className={styles.items}>
                {coverages.map((label) => (
                  <li key={label} className={styles.item}>
                    <span className={styles.mark}><Tick size={10} /></span>
                    {label}
                  </li>
                ))}
              </ul>
              {/* Live quotes have no exclusions; skip the empty column. */}
              {exclusions.length > 0 && <ul className={styles.items}>
                {exclusions.map((label) => (
                  <li key={label} className={styles.item}>
                    <span className={styles.mark}><Cross size={10} /></span>
                    {label}
                  </li>
                ))}
              </ul>}
            </div>
          </div>

          <div className={styles.foot}>
            <hr className={styles.rule} />
            <p className={styles.hint}>
              <svg viewBox="0 0 12 12" width="12" height="12" fill="none" aria-hidden>
                <circle cx="6" cy="6" r="5.35" stroke="currentColor" strokeWidth="1.1" />
                <circle cx="6" cy="3.7" r="0.7" fill="currentColor" />
                <path d="M6 5.6v3" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
              </svg>
              {hint}
            </p>
            <button type="button" className={styles.cta} onClick={onClose}>
              {ctaLabel}
              <ArrowRight size={12} />
            </button>
          </div>
        </section>
      </div>
    </SideDrawer>
  );
}
