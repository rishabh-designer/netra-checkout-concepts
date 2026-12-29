"use client";

import { useCallback, useRef, useState } from "react";
import type { KnowMoreContent } from "@netra/types/productPage";
import { NetraBot, type NetraBotHandle } from "@netra/components/ui/NetraBot";
import { SideDrawer } from "@netra/components/ui/SideDrawer";
import styles from "./KnowMoreDrawer.module.css";

/** NetraBot animation for each point on hover. A `state` loops while hovered; a `react` plays once. */
const POINT_BOT: ({ state: string } | { react: string })[] = [{ state: "searching" }, { state: "reading" }, { react: "nodYes" }];

export interface KnowMoreDrawerProps {
  open: boolean;
  onClose: () => void;
  content: KnowMoreContent;
}

/** The "What Is BimaNetra?" popup opened from the lead form's Know More link. Loaded on demand by LeadForm. */
export function KnowMoreDrawer({ open, onClose, content }: KnowMoreDrawerProps) {
  const botRef = useRef<NetraBotHandle>(null);
  const [botState, setBotState] = useState("idle");
  const [botAway, setBotAway] = useState(false);
  const close = useCallback(() => {
    onClose();
    setBotState("idle");
    setBotAway(false);
  }, [onClose]);

  return (
    <SideDrawer
      open={open}
      onClose={close}
      title={content.title}
      closeLabel={content.closeLabel}
      placement="center"
      width={720}
      aboveTitle={
        <span className={styles.bot} onPointerEnter={() => setBotState("happyIdle")} onPointerLeave={() => setBotState("idle")}>
          <NetraBot ref={botRef} state={botState} follow="page" size={56} visible={open && !botAway} enter="blurRise" exit="ditherOut" />
        </span>
      }
      onCloseHover={setBotAway}
    >
      <div className={styles.body}>
        <p className={styles.intro}>{content.intro}</p>
        <ul className={styles.list}>
          {content.points.map((point, i) => (
            <li
              key={point.title}
              className={styles.point}
              onPointerEnter={() => {
                const act = POINT_BOT[i];
                if (!act) return;
                if ("react" in act) botRef.current?.react(act.react);
                else setBotState(act.state);
              }}
              onPointerLeave={() => setBotState("idle")}
            >
              <span className={styles.title}>{point.title}</span>
              <span className={styles.text}>{point.body}</span>
            </li>
          ))}
        </ul>
      </div>
    </SideDrawer>
  );
}
