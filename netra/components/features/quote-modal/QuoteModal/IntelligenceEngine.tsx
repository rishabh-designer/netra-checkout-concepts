"use client";

import { memo, useEffect, useState, type Ref } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { NetraBot, type NetraBotHandle } from "@netra/components/ui/NetraBot";
import { AgentProgress } from "@netra/components/ui/AgentProgress";
import { AITextLoading } from "@netra/components/ui/AITextLoading";
import { RingSweep } from "@netra/components/ui/RingSweep";
import { ChevronDown, FilledCheck, StrokeCheck } from "@netra/components/ui/InteractiveInput/icons";
import { useStream } from "@netra/lib/useStream";
import { cn } from "@netra/lib/utils";
import { EASE_STD } from "@netra/lib/motion";
import type { EngineTask, IntelligenceEngine as IntelligenceEngineContent } from "@netra/types/productPage";
import type { ResearchView } from "../useResearchTimeline";
import { ResearchScan } from "../ResearchScan";
import { container, item } from "./engineMotion";
import styles from "./QuoteModal.module.css";

/** The mobile sheet's engine card, as TaskRow sees it. */
export interface EngineSheet {
  expanded: boolean;
  closing: boolean;
  toggle: () => void;
}

/** Left panel of the quote modal: NetraBot, a progress meter and the task list.
 *  Memoized so typing in the form doesn't re-render it. */
export const IntelligenceEngine = memo(function IntelligenceEngine({
  engine,
  stepIndex,
  companyName,
  profileComplete,
  research,
  reduced,
  sheet,
  onReplyDone,
  botState,
  introBotRef,
  stripBotRef,
}: {
  engine: IntelligenceEngineContent;
  stepIndex: number;
  companyName: string;
  profileComplete: boolean;
  research: ResearchView;
  reduced: boolean;
  sheet?: EngineSheet;
  /** Called when the intro message has finished typing. */
  onReplyDone?: () => void;
  botState: string;
  /** The panel's bot and the mobile strip's bot. */
  introBotRef: Ref<NetraBotHandle>;
  stripBotRef: Ref<NetraBotHandle>;
}) {
  const message = engine.messageTemplate.replace("{company}", companyName || "your company");
  // The reply isn't shown (NetraBot replaces it), but it still "types" so the
  // task list appears at the same pace as before.
  const [replyBefore, replyAfter = ""] = engine.messageTemplate.split("{company}");
  const reply = useStream([replyBefore, companyName || "your company", replyAfter]);
  useEffect(() => {
    if (reply.done) onReplyDone?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per reply
  }, [reply.done]);
  return (
    <motion.div
      className={styles.engine}
      variants={container}
      initial={reduced ? "visible" : "hidden"}
      animate="visible"
    >
      <motion.div variants={item} className={styles.engineIntro}>
        <NetraBot ref={introBotRef} state={reply.done ? botState : "thinking"} follow="page" size={64} label={message} />
      </motion.div>

      {/* The task list only appears once the reply has finished typing. */}
      <div className={styles.runnerRow}>
      {sheet && (
        <span className={styles.stripBot}>
          <NetraBot ref={stripBotRef} state={botState} follow="page" size={48} />
        </span>
      )}
      <AnimatePresence initial={false}>
      {reply.done && (
      <motion.div
        key="runner"
        className={styles.engineRunner}
        layout={reduced || sheet ? false : "position"}
        initial={reduced ? false : "hidden"}
        animate="visible"
        variants={container}
      >
        <motion.div variants={item} className={styles.meterRow}>
          <AgentProgress
            key={stepIndex}
            label={engine.headingLabels[stepIndex] ?? engine.headingLabels[0]}
            running={stepIndex === 0 ? !profileComplete : !research.done}
            hideTime
            labelClassName={styles.meterHeading}
          />
        </motion.div>

        <motion.ol variants={item} className={styles.taskList}>
          {engine.tasks.map((task, i) => (
            <TaskRow
              key={task.doneLabel}
              task={task}
              state={i < stepIndex ? "done" : i === stepIndex ? "active" : "pending"}
              profileComplete={profileComplete}
              research={research}
              scan={engine.scan}
              reduced={reduced}
              sheet={sheet}
            />
          ))}
        </motion.ol>
      </motion.div>
      )}
      </AnimatePresence>
      </div>
    </motion.div>
  );
});

function TaskRow({
  sheet,
  task,
  state,
  profileComplete,
  research,
  scan,
  reduced,
}: {
  task: EngineTask;
  state: "done" | "active" | "pending";
  profileComplete: boolean;
  research: ResearchView;
  scan: IntelligenceEngineContent["scan"];
  reduced: boolean;
  /** Mobile only: the modal controls the expand/collapse state. */
  sheet?: EngineSheet;
}) {
  // Keep hooks above the early returns for done/pending.
  const [localExpanded, setLocalExpanded] = useState(true);
  const waiting = state === "active" && !task.hasSearch && !!task.waitingLabel && !profileComplete;
  const expanded = sheet ? sheet.expanded : localExpanded;
  const closing = sheet?.closing ?? false;
  const toggle = () => (sheet ? sheet.toggle() : setLocalExpanded((v) => !v));

  // "position" layout avoids Motion scaling (and warping) the rows. Off on the
  // mobile sheet: it fights the sheet's own fold animation.
  const layoutMode = reduced || sheet ? false : "position";
  const layoutTransition = {
    layout: { duration: 0.4, ease: EASE_STD },
  };

  if (state === "done") {
    return (
      <motion.li
        layout={layoutMode}
        transition={layoutTransition}
        className={cn(styles.taskRow, styles.taskDone)}
      >
        <FilledCheck color="var(--color-brand-primary)" />
        <span className={styles.taskDoneLabel}>{task.doneLabel}</span>
      </motion.li>
    );
  }
  if (state === "pending") {
    return (
      <motion.li
        layout={layoutMode}
        transition={layoutTransition}
        className={cn(styles.taskRow, styles.taskPending)}
      >
        <RingSweep spin={false} muted />
        <span className={styles.taskPendingLabel}>{task.activeLabel}</span>
      </motion.li>
    );
  }

  const label =
    !task.hasSearch && profileComplete ? task.readyLabel ?? task.activeLabel : task.activeLabel;
  return (
    <motion.li
      layout={layoutMode}
      transition={layoutTransition}
      className={cn(styles.taskRow, styles.taskActiveRow, task.hasSearch && !expanded && styles.taskActiveCollapsed)}
    >
      {task.hasSearch ? (
        <button
          type="button"
          className={cn(styles.taskHead, styles.taskHeadButton)}
          onClick={toggle}
          aria-expanded={expanded}
          data-closing={closing || undefined}
        >
          {/* Once the research is done, show a tick and stop the shimmer so it doesn't look like it's still working. */}
          {research.done ? <StrokeCheck color="var(--color-brand-primary)" /> : <RingSweep />}
          {research.done ? (
            <span className={styles.taskActiveLabel}>{(research.assessed === false ? task.unassessedLabel : undefined) ?? task.waitingLabel ?? label}</span>
          ) : (
            <AITextLoading text={label} className={styles.taskActiveLabel} />
          )}
          <motion.span
            className={styles.taskChevron}
            // Rotate as soon as folding starts, not after it finishes.
            animate={{ rotate: expanded && !closing ? 0 : 180 }}
            transition={{ duration: reduced ? 0 : 0.3, ease: EASE_STD }}
          >
            <ChevronDown />
          </motion.span>
        </button>
      ) : (
        <div className={styles.taskHead}>
          {profileComplete ? (
            <FilledCheck color="var(--color-brand-primary)" />
          ) : waiting ? (
            <StrokeCheck color="var(--color-brand-primary)" tick={false} />
          ) : (
            <RingSweep />
          )}
          {waiting ? (
            <span className={styles.taskActiveLabel}>{task.waitingLabel}</span>
          ) : (
            <AITextLoading text={label} className={styles.taskActiveLabel} />
          )}
        </div>
      )}
      {task.hasSearch && (
        <AnimatePresence>
          {expanded && (
            <motion.div
              key="body"
              className={styles.taskBody}
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: reduced ? 0 : 0.2 } }}
              exit={{ opacity: 0, transition: { duration: reduced || closing ? 0 : 0.2 } }}
            >
              {/* Height comes from layout, so reveal by fading the content instead of animating height. */}
              <motion.div
                className={styles.taskBodyInner}
                initial={reduced ? false : { opacity: 0 }}
                animate={{
                  opacity: 1,
                  transition: { duration: reduced ? 0 : 0.28, delay: reduced ? 0 : 0.12, ease: EASE_STD },
                }}
                exit={reduced || closing ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, transition: { duration: 0.15, ease: EASE_STD } }}
              >
                <ResearchScan
                  {...scan}
                  lines={task.scanLines ?? []}
                  settled={research.instant}
                  done={research.done}
                  onScanned={research.onStreamDone}
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </motion.li>
  );
}
