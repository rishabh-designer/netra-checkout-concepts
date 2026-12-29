"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from "framer-motion";
import { FilledCheck } from "@netra/components/ui/InteractiveInput/icons";
import { EASE_EASY } from "@netra/lib/motion";
import { BEND_MAX, BEND_PER, FLIP, PAGE_H, PAGE_W, PAPER_SPRING, SEGS, scanKeyframes } from "./scanKeyframes";
import styles from "./ResearchScan.module.css";

export interface ResearchScanProps {
  /** One title per sweep of the scan bar. */
  lines: string[];
  note: string;
  /** Title and note shown once the research is done. */
  doneTitle: string;
  doneNote: string;
  /** Already researched (revisit or reduced motion): skip the animation. */
  settled: boolean;
  /** All fields have answers: stop and show the tick. */
  done: boolean;
  /** Called when a scan loop finishes, so the fields can fill in. */
  onScanned?: () => void;
}

/** Page tilt in degrees while scanning. */
const TILT = 8;
/** Fade time between loops while waiting for the details. */
const REPLAY_FADE_MS = 200;
const SEG_W = PAGE_W / (2 * SEGS);
/** Widths (%) of the placeholder text lines; 0 is a paragraph gap. */
const LINES = [72, 92, 100, 64, 0, 100, 86, 48];

function Glint({ y }: { y: MotionValue<number> }) {
  return (
    <motion.span
      className={styles.glint}
      style={{ y }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: EASE_EASY }}
    >
      <span className={styles.dither} data-band="near" />
      <span className={styles.dither} data-band="mid" />
      <span className={styles.dither} data-band="far" />
    </motion.span>
  );
}

/** The full sheet, offset by `left` so each strip shows only its own slice. */
function Sheet({ left, glint }: { left: number; glint: ReactNode }) {
  return (
    <div className={styles.sheet} style={{ left }}>
      {LINES.map((w, i) => (w ? <span key={i} className={styles.line} data-head={i === 0 || undefined} style={{ width: `${w}%` }} /> : <span key={i} className={styles.gap} />))}
      {glint}
    </div>
  );
}

/**
 * One vertical slice of the page. Strips nest from the middle (j = 0) out to
 * the edge, each hinged by `bend`, so the page curves as it turns.
 */
function Strip({ side, j, bend, bar, glint }: { side: "left" | "right"; j: number; bend: MotionValue<number>; bar: { y: MotionValue<number>; opacity: MotionValue<number> }; glint: ReactNode }) {
  const outer = j === SEGS - 1;
  // Strip's offset from the page's left edge. The back side is mirrored.
  const x0 = side === "right" ? PAGE_W / 2 + j * SEG_W : PAGE_W / 2 - (j + 1) * SEG_W;
  return (
    <motion.div className={styles.strip} data-side={side} data-outer={outer || undefined} style={j > 0 ? { rotateY: bend } : undefined}>
      <div className={styles.slice}>
        <Sheet left={-x0} glint={glint} />
      </div>
      <div className={styles.slice} data-back>
        <Sheet left={-(PAGE_W - x0 - SEG_W)} glint={glint} />
      </div>
      <span className={styles.edge} data-side="top" />
      <span className={styles.edge} data-side="bottom" />
      {outer && <span className={styles.edge} data-side="end" />}
      <motion.span className={styles.bar} style={bar}>
        <span className={styles.slab} data-side="front" />
        <span className={styles.slab} data-side="back" />
        <span className={styles.slab} data-side="top" />
        <span className={styles.slab} data-side="bottom" />
        {outer && <span className={styles.slab} data-side="end" />}
      </motion.span>
      {!outer && <Strip side={side} j={j + 1} bend={bend} bar={bar} glint={glint} />}
    </motion.div>
  );
}

/**
 * Decorative "scanning a document" animation shown while a step is researched.
 * It loops until `done`, then shows a tick. Uses no real company data.
 */
export function ResearchScan({ lines, note, doneTitle, doneNote, settled: settledProp, done, onScanned }: ResearchScanProps) {
  const [settled] = useState(settledProp || done);
  const rest = settled || done;
  const [phase, setPhase] = useState(0);
  const onScannedRef = useRef(onScanned);
  useEffect(() => {
    onScannedRef.current = onScanned;
  }, [onScanned]);

  const n = Math.max(1, lines.length);
  const k = useMemo(() => scanKeyframes(n), [n]);

  // The page bends more the faster it turns.
  const turn = useMotionValue(0);
  const tilt = useMotionValue(settled ? 0 : TILT);
  const spin = useVelocity(turn);
  const drag = useTransform(spin, (v) => Math.max(-BEND_MAX, Math.min(BEND_MAX, -v * BEND_PER)));
  const bend = useSpring(drag, PAPER_SPRING);
  const shadow = useTransform(turn, (r) => Math.max(0.1, Math.abs(Math.cos((r * Math.PI) / 180))));
  // Switch title each time the page passes edge-on.
  useMotionValueEvent(turn, "change", (r) => setPhase(Math.min(n - 1, Math.max(0, Math.floor((r + 90) / 180)))));

  // Run one loop, then call onScanned. If the details still aren't in,
  // fade the bar and replay the loop.
  const barY = useMotionValue(settled ? PAGE_H : 0);
  const barA = useMotionValue(settled ? 0 : 1);
  const bar = useMemo(() => ({ y: barY, opacity: barA }), [barY, barA]);
  const [round, setRound] = useState(0);
  const doneRef = useRef(done);
  useEffect(() => {
    doneRef.current = done;
  }, [done]);
  useEffect(() => {
    if (rest) return;
    if (round > 0) {
      turn.jump(0);
      barY.jump(0);
      barA.jump(1);
    }
    const runs = [animate(barY, k.bar.values, { duration: k.total / 1000, ease: EASE_EASY, times: k.bar.times })];
    const ids = k.flips.map((t, i) => window.setTimeout(() => runs.push(animate(turn, (i + 1) * 180, FLIP)), t));
    ids.push(
      window.setTimeout(() => {
        onScannedRef.current?.();
        if (doneRef.current) return;
        runs.push(animate(barA, 0, { duration: REPLAY_FADE_MS / 1000, ease: EASE_EASY }));
        ids.push(window.setTimeout(() => setRound((r) => r + 1), REPLAY_FADE_MS));
      }, k.total),
    );
    return () => {
      ids.forEach((id) => window.clearTimeout(id));
      runs.forEach((r) => r.stop());
    };
  }, [rest, round, k, barY, barA, turn]);
  useEffect(() => {
    if (!done || settled) return;
    const runs = [
      animate(barA, 0, { duration: 0.2, ease: EASE_EASY }),
      animate(turn, k.end, FLIP),
      animate(tilt, 0, { duration: 0.4, ease: EASE_EASY }),
    ];
    return () => runs.forEach((r) => r.stop());
  }, [done, settled, k, barA, turn, tilt]);

  const glint = <AnimatePresence>{!rest && <Glint key="glint" y={barY} />}</AnimatePresence>;

  return (
    <div className={styles.scan}>
      <div className={styles.stage} aria-hidden>
        <motion.span className={styles.shadow} style={{ scaleX: shadow }} />
        <motion.div className={styles.page} style={{ rotateY: turn, rotateX: tilt }}>
          <Strip side="left" j={0} bend={bend} bar={bar} glint={glint} />
          <Strip side="right" j={0} bend={bend} bar={bar} glint={glint} />
          <span className={styles.tickPin}>
            <AnimatePresence>
              {rest && (
                <motion.span
                  key="tick"
                  className={styles.tick}
                  initial={settled ? false : { opacity: 0, scale: 0.4 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, ease: EASE_EASY, delay: 0.15 }}
                >
                  <FilledCheck color="var(--color-brand-primary)" />
                </motion.span>
              )}
            </AnimatePresence>
          </span>
        </motion.div>
      </div>

      <div className={styles.copy} aria-live="polite">
        <div className={styles.titleRow}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={rest ? "done" : phase}
              className={styles.title}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15, ease: EASE_EASY }}
            >
              {rest ? doneTitle : lines[phase]}
            </motion.p>
          </AnimatePresence>
        </div>
        <p className={styles.note}>{rest ? doneNote : note}</p>
      </div>
    </div>
  );
}
