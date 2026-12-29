"use client";

import { useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { NetraBot } from "@netra/components/ui/NetraBot";
import { useOnScreen } from "@netra/lib/hooks/useOnScreen";
import { useTypewriter } from "./useTypewriter";
import styles from "./AskNetra.module.css";

export interface AskNetraProps {
  /** Field label; also shown as static text when motion is reduced. */
  placeholder: string;
  askLabel: string;
  /** Sample questions typed out in the field one by one, in random order. */
  prompts: string[];
  /** Starter questions shown as chips under the field. */
  suggestions: string[];
  /** Opens the chat drawer when the field is clicked. */
  onOpen: () => void;
  /** Asks a chip's question straight away. */
  onAsk: (question: string) => void;
}

/**
 * Fake chat field on the Quotes page that types sample questions. It's a
 * button, not an input: clicking it opens the chat drawer.
 */
export function AskNetra({ placeholder, askLabel, prompts, suggestions, onOpen, onAsk }: AskNetraProps) {
  const reduced = !!useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const onScreen = useOnScreen(wrapRef);
  const typed = useTypewriter(prompts, !reduced && onScreen);
  return (
    <div ref={wrapRef} className={styles.wrap}>
      <div className={styles.box}>
        <div className={styles.row}>
          <span className={styles.bot} aria-hidden>
            <NetraBot state="idle" follow="page" size={40} />
          </span>
          <button type="button" className={styles.field} onClick={onOpen} aria-haspopup="dialog" aria-label={placeholder}>
            {reduced ? (
              <span className={styles.prompt}>{placeholder}</span>
            ) : (
              // Anchored right when a line overflows, so the caret stays visible.
              <span className={styles.prompt} data-typed aria-hidden>
                <span className={styles.typed} data-typing={typed.typing || undefined}>
                  {typed.text}
                  <span className={styles.caret} />
                </span>
              </span>
            )}
            <span className={styles.ask}>{askLabel}</span>
          </button>
        </div>
        {!!suggestions.length && (
          <ul className={styles.chips}>
            {suggestions.map((s) => (
              <li key={s}>
                <button type="button" className={styles.chip} onClick={() => onAsk(s)}>
                  {s}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
