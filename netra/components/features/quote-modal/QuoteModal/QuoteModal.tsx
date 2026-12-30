"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { NetraBotHandle } from "@netra/components/ui/NetraBot";
import { IkkatMark } from "@netra/components/ui/IkkatMark";
import { CloseButton, IconButton } from "@netra/components/ui/IconButton";
import { Button } from "@netra/components/ui/Button";
import { Chevron } from "@netra/components/icons/Chevron";
import { EASE_OUT as MORPH_EASE } from "@netra/lib/motion";
import { useAtMost } from "@netra/lib/media";
import { useDialog } from "@netra/lib/dialog";
import { useStableCallback } from "@netra/lib/hooks/useStableCallback";
import type { QuoteModalContent } from "@netra/types/productPage";
import { useResearchTimeline, type ResearchView } from "../useResearchTimeline";
import { IntelligenceEngine, type EngineSheet } from "./IntelligenceEngine";
import { StepPills } from "./StepPills";
import styles from "./QuoteModal.module.css";

/** Fallback: mark a research step done after this long, in case the scan never reports back. */
const RESEARCH_FALLBACK_MS = 6800;
/** Must match the CSS engine-grow / engine-shrink duration. */
const ENGINE_MS = 600;
/** How long the Profile intro stays open after the message finishes typing. */
const INTRO_HOLD_MS = 900;
/** Delay after a step change before the engine card auto-opens. */
const AUTO_OPEN_MS = 450;
/** How long after the last keystroke NetraBot stops "listening". */
const TYPING_MS = 1200;
/** How long the card shows the result before auto-closing. */
const RESULT_HOLD_MS = 900;

const MORPH_SPRING = { type: "spring", stiffness: 420, damping: 40, mass: 0.5 } as const;

function morphView(reduced: boolean | null) {
  return reduced
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1, transition: { duration: 0.18, ease: MORPH_EASE } },
        exit: { opacity: 0, transition: { duration: 0.14, ease: MORPH_EASE } },
      }
    : {
        initial: { opacity: 0, y: 8, filter: "blur(4px)" },
        animate: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.24, ease: MORPH_EASE } },
        exit: { opacity: 0, y: -8, filter: "blur(4px)", transition: { duration: 0.16, ease: MORPH_EASE } },
      };
}

export interface QuoteModalFooter {
  label: string;
  tone?: "primary" | "secondary";
  disabled?: boolean;
  /** Tooltip while disabled, saying why. */
  blockedTip?: string;
  busy?: boolean;
  onClick: () => void;
}

export type QuoteModalCopy = Pick<QuoteModalContent, "engine" | "stepperLabels">;

/** Whether the current step's research animation has finished. True outside the modal. */
const ResearchDone = createContext(true);
export const useLiveResearchDone = () => useContext(ResearchDone);

export interface QuoteModalProps {
  open: boolean;
  onClose: () => void;
  content: QuoteModalCopy;
  companyName: string;
  /** Rendered behind the modal while open (e.g. the Quotes skeleton). */
  backdrop?: ReactNode;
  /** Index of the current step (Profile, Business, Risk). */
  step: number;
  /** Key for the form content; changing it cross-fades (screens can share a step). */
  screen: string;
  body: ReactNode;
  /** null when the body renders its own button. */
  footer: QuoteModalFooter | null;
  onBack?: () => void;
  profileComplete: boolean;
  /** Data is still loading (e.g. the D&O report); research keeps playing until it arrives. */
  researching?: boolean;
  /** false when the research found nothing (e.g. the company lookup was refused): the panel asks for details instead of saying they were assessed. */
  assessed?: boolean;
  /** The first step the customer walks: the lead flow skips Profile (1), so its pill isn't shown. */
  firstStep?: number;
  /** false: no ×, Esc or scrim click (the lead flow, before the quotes page); ‹ steps back instead. */
  dismissible?: boolean;
  /** false (no underwriting engine for the product): no research animation; `content.engine` is the plain guide. */
  research?: boolean;
  /** The "Intelligence Engine" panel beside the form (default on). Off, for a product without Netra (the design's
   *  WC): the form panel alone, which the modal hugs. */
  engine?: boolean;
}

/**
 * Onboarding modal: the caller's form beside the Intelligence Engine panel.
 * On phones it's a bottom sheet, and the engine card opens over the form.
 */
export function QuoteModal({ open, onClose, content, companyName, backdrop, step: stepIndex, screen, body, footer: ownFooter, onBack, profileComplete, researching = false, assessed = true, firstStep = 0, dismissible = true, research: researchOn = true, engine = true }: QuoteModalProps) {
  const reduced = useReducedMotion();
  const sheet = useAtMost("sheet");
  // Mobile engine card: "intro" (open on arrival), "open", "closing", "closed" (collapsed strip).
  const [engineState, setEngineState] = useState<"closed" | "intro" | "open" | "closing">("closed");
  const glowRef = useRef<HTMLDivElement>(null);
  // True when opened automatically (not by the user), so it closes itself when research finishes.
  const autoOpenRef = useRef(false);
  const openEngine = (auto: boolean) => {
    const glow = glowRef.current;
    if (glow) glow.style.setProperty("--engine-from", `${glow.offsetHeight}px`);
    autoOpenRef.current = auto;
    setEngineState("open");
  };
  // Briefly apply the closed layout (before paint) to measure the target sizes
  // for the close animation, so nothing jumps when it finishes.
  const measureFold = () => {
    const glow = glowRef.current;
    const modal = glow?.closest<HTMLElement>("[data-engine]");
    const meter = glow?.querySelector<HTMLElement>(`.${styles.meterRow}`);
    const row = glow?.querySelector<HTMLElement>(`.${styles.taskActiveRow}`);
    if (!glow || !modal) return;
    // Measuring resets scrollTop; save and restore it, or the intro jumps into view.
    const scroller = glow.querySelector<HTMLElement>(`.${styles.rightScroll}`);
    const scrolled = scroller?.scrollTop ?? 0;
    const meterTop = () => (meter ? meter.getBoundingClientRect().top - glow.getBoundingClientRect().top : 0);
    const openTop = meterTop();
    const prev = modal.dataset.engine;
    modal.dataset.engine = "closed";
    glow.style.setProperty("--engine-from", `${glow.offsetHeight}px`);
    glow.style.setProperty("--intro-fold", `${Math.max(0, openTop - meterTop())}px`);
    glow.style.setProperty("--task-fold", `${row?.offsetHeight ?? 0}px`);
    modal.dataset.engine = prev;
    if (scroller) scroller.scrollTop = scrolled;
  };
  const closeEngine = () => {
    autoOpenRef.current = false;
    measureFold();
    setEngineState((s) => (s === "open" || s === "intro" ? (reduced ? "closed" : "closing") : s));
  };

  /** Steps whose research already played, so revisits skip the animation. Each open starts afresh. */
  const probedRef = useRef<Set<number>>(new Set());
  const [openCount, setOpenCount] = useState(0);
  useEffect(() => {
    if (!open) return;
    probedRef.current = new Set();
    setOpenCount((n) => n + 1);
  }, [open]);

  // Profile, reduced motion and revisited steps skip the research animation.
  // While `researching`, it keeps playing until the data arrives.
  const collecting = stepIndex === 0;
  const instant = !researchOn || !!reduced || collecting || (probedRef.current.has(stepIndex) && !researching);
  const tl = useResearchTimeline({ runKey: `${openCount}:${stepIndex}`, active: open, instant, fallbackMs: RESEARCH_FALLBACK_MS });
  const ready = tl.done && !researching;
  useEffect(() => {
    if (ready && !collecting) probedRef.current.add(stepIndex);
  }, [ready, stepIndex, collecting]);

  // Mobile: Profile opens with the engine card up and closes it after the intro.
  // Research steps auto-open the card, then close it when research is done.
  const introSeenRef = useRef(false);
  const autoResearch = !!content.engine.tasks[stepIndex]?.hasSearch && !instant;
  useEffect(() => {
    autoOpenRef.current = false;
    if (!open || !sheet || reduced || !engine) {
      if (!open) introSeenRef.current = false;
      setEngineState("closed");
      return;
    }
    // Marked seen only in onReplyDone, so a Strict Mode re-run doesn't cut the intro short.
    if (stepIndex === 0) {
      setEngineState(introSeenRef.current ? "closed" : "intro");
      return;
    }
    setEngineState("closed");
    if (!autoResearch) return;
    const id = window.setTimeout(() => openEngine(true), AUTO_OPEN_MS);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- per step / open
  }, [open, stepIndex, sheet]);
  useEffect(() => {
    if (!ready || engineState !== "open" || !autoOpenRef.current) return;
    const id = window.setTimeout(closeEngine, RESULT_HOLD_MS);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, engineState]);
  useEffect(() => {
    if (engineState !== "closing") return;
    const id = window.setTimeout(() => setEngineState("closed"), ENGINE_MS);
    return () => window.clearTimeout(id);
  }, [engineState]);
  // Stable callbacks and memoized objects keep the memoized IntelligenceEngine
  // from re-rendering on every keystroke.
  const onReplyDone = useStableCallback(() => {
    if (!sheet) return;
    window.setTimeout(() => {
      introSeenRef.current = true;
      measureFold();
      setEngineState((s) => (s === "intro" ? "closing" : s));
    }, INTRO_HOLD_MS);
  });
  const toggleEngine = useStableCallback(() => {
    if (engineState === "closed") openEngine(false);
    else if (engineState !== "closing") closeEngine();
  });
  const engineSheet = useMemo<EngineSheet | undefined>(
    () => (sheet && engine ? { expanded: engineState !== "closed", closing: engineState === "closing", toggle: toggleEngine } : undefined),
    [sheet, engine, engineState, toggleEngine],
  );
  const research = useMemo<ResearchView>(() => ({ instant, done: ready, assessed, onStreamDone: tl.onStreamDone }), [instant, ready, assessed, tl.onStreamDone]);

  // Each step starts at its top (the fields keep their scroller, so it would keep its place).
  const fieldsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (fieldsRef.current) fieldsRef.current.scrollTop = 0;
  }, [stepIndex]);

  const panelRef = useRef<HTMLDivElement>(null);
  useDialog({ open, onClose, panelRef, closeOnEscape: dismissible });

  // Both bots (panel and mobile strip) share one state: listening while typing, then a nod.
  const introBotRef = useRef<NetraBotHandle>(null);
  const stripBotRef = useRef<NetraBotHandle>(null);
  const [typing, setTyping] = useState(false);
  const typingTimer = useRef<number | undefined>(undefined);
  const noteTyping = () => {
    setTyping(true);
    window.clearTimeout(typingTimer.current);
    typingTimer.current = window.setTimeout(() => {
      setTyping(false);
      introBotRef.current?.react("nodYes");
      stripBotRef.current?.react("nodYes");
    }, TYPING_MS);
  };
  useEffect(() => () => window.clearTimeout(typingTimer.current), []);
  const [fieldOpen, setFieldOpen] = useState(false);
  const botState = typing
    ? "listening"
    : fieldOpen
      ? "thinking"
      : ownFooter && !ownFooter.disabled
        ? "happyIdle"
        : stepIndex > 0 && !ready
          ? "searching"
          : "idle";

  const footer: QuoteModalFooter | null = ownFooter && { tone: "primary", ...ownFooter };

  return (
    <AnimatePresence>
      {open && backdrop && (
        <motion.div
          key="backdrop"
          className={styles.backdrop}
          aria-hidden
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          {backdrop}
        </motion.div>
      )}
      {open && (
        <motion.div
          key="overlay"
          className={styles.overlay}
          onClick={dismissible ? onClose : undefined}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: MORPH_EASE }}
        >
          <motion.div
            ref={panelRef}
            tabIndex={-1}
            // Enter submits the step, unless a field, button or list handles it.
            onKeyDown={(e) => {
              if (e.key !== "Enter" || e.defaultPrevented || e.nativeEvent.isComposing) return;
              const t = e.target as HTMLElement;
              if (t.closest("input, textarea, button, a, [role='combobox'], [role='listbox']")) return;
              e.preventDefault();
              if (footer && !footer.disabled && !footer.busy) footer.onClick();
            }}
            className={styles.modal}
            data-engine={engineSheet ? engineState : undefined}
            role="dialog"
            aria-modal="true"
            aria-label={content.stepperLabels[stepIndex]}
            onClick={(e) => e.stopPropagation()}
            {...(sheet
              ? {
                  initial: { y: reduced ? 0 : "100%" },
                  animate: { y: 0 },
                  exit: { y: reduced ? 0 : "100%", transition: { duration: 0.28, ease: [0.4, 0, 1, 1] } },
                  transition: { duration: 0.45, ease: MORPH_EASE },
                }
              : {
                  initial: { y: reduced ? 0 : 20, scale: reduced ? 1 : 0.97, opacity: 0 },
                  animate: { y: 0, scale: 1, opacity: 1 },
                  exit: {
                    y: reduced ? 0 : 20,
                    scale: reduced ? 1 : 0.98,
                    opacity: 0,
                    transition: { duration: 0.18, ease: MORPH_EASE },
                  },
                  transition: MORPH_SPRING,
                })}
          >
            <div className={styles.left}>
              {/* Only the fields scroll, so the footer stays on screen. */}
              <div className={styles.formStack}>
                <header className={styles.header}>
                  <div className={styles.headerLead}>
                    {onBack && (
                      <IconButton label="Back" onClick={onBack}>
                        <Chevron dir="left" />
                      </IconButton>
                    )}
                    <h2 className={styles.title}>{content.stepperLabels[stepIndex]}</h2>
                    {/* Only the steps the customer walks (the lead flow starts at Business). */}
                    <StepPills steps={content.stepperLabels.slice(firstStep)} active={stepIndex - firstStep} />
                  </div>
                  {dismissible && <CloseButton label="Close" onClick={onClose} />}
                </header>

                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={screen}
                    ref={fieldsRef}
                    className={styles.fields}
                    data-screen={screen}
                    {...morphView(reduced)}
                    onFocus={() => setFieldOpen(true)}
                    onBlur={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFieldOpen(false);
                    }}
                    onInputCapture={noteTyping}
                  >
                    <ResearchDone.Provider value={ready}>{body}</ResearchDone.Provider>
                  </motion.div>
                </AnimatePresence>
              </div>

              {footer && (
                <div className={styles.actionRow}>
                  <div className={styles.rowSep} aria-hidden>
                    <span className={styles.rowSepLine} />
                    <IkkatMark pattern={3} width={12} className={styles.rowMark} />
                    <span className={styles.rowSepLine} />
                  </div>
                  <Button
                    arrow
                    block
                    tone={footer.tone}
                    disabled={footer.disabled || footer.busy}
                    blockedTip={footer.busy ? undefined : footer.blockedTip}
                    aria-busy={footer.busy || undefined}
                    onClick={footer.onClick}
                  >
                    {footer.label}
                  </Button>
                </div>
              )}
            </div>

            {engine && (
            <div ref={glowRef} className={styles.rightGlow}>
              <div className={styles.right}>
                <div className={styles.rightScroll}>
                  <IntelligenceEngine
                    engine={content.engine}
                    stepIndex={stepIndex}
                    companyName={companyName}
                    profileComplete={profileComplete}
                    research={research}
                    reduced={!!reduced}
                    sheet={engineSheet}
                    onReplyDone={onReplyDone}
                    botState={botState}
                    introBotRef={introBotRef}
                    stripBotRef={stripBotRef}
                  />
                </div>
              </div>
            </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
