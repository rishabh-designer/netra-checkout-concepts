"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { QuotesChatContent } from "@netra/types/quotesPage";
import type { QuotesChatSession } from "./useQuotesChat";
import { AITextLoading } from "@netra/components/ui/AITextLoading";
import styles from "./QuotesChat.module.css";
import { EASE_OUT as EASE } from "@netra/lib/motion";
import { boldParts } from "@netra/lib/bold-text";

export interface QuotesChatProps {
  content: QuotesChatContent;
  /** Owned by the page so the conversation survives the drawer closing. */
  session: QuotesChatSession;
  /** Starter questions, shown until the first one is asked. */
  suggestions: string[];
  /** Focuses the input when true. */
  open?: boolean;
}

/** "Ask NetraBot" chat in the Quotes page's drawer (SideDrawer supplies the title bar
 *  and surface). Answers come from the page's own data; it compares quotes but never
 *  recommends an insurer. */
export function QuotesChat({ content, session, suggestions, open = true }: QuotesChatProps) {
  const reduced = useReducedMotion();
  const { messages, thinking } = session;
  const [draft, setDraft] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus after the drawer has started sliding in.
  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 120);
    return () => window.clearTimeout(id);
  }, [open]);

  // Keep the newest message in view.
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reduced ? "auto" : "smooth" });
  }, [messages, thinking, reduced]);

  const ask = (text: string) => {
    if (!text.trim() || thinking) return;
    session.ask(text);
    setDraft("");
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    ask(draft);
  };

  const asked = messages.some((m) => m.from === "you");

  return (
    <section className={styles.chat} data-variant="drawer" aria-label={content.title}>
      <header className={styles.head}>
        <h2 className={styles.title}>{content.title}</h2>
      </header>
      <hr className={styles.rule} />

      <div ref={listRef} className={styles.list} role="log" aria-live="polite">
        {messages.map((m) => (
          <motion.div
            key={m.id}
            className={styles.message}
            data-from={m.from}
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            {m.cards ? (
              <div className={styles.answer}>
                <Bubble text={m.text} bot={m.from === "bot"} />
                <ul className={styles.cards}>
                  {m.cards.map((c) => (
                    <li key={c.insurer} className={styles.card}>
                      <span className={styles.cardInsurer}>{c.insurer}</span>
                      <span className={styles.cardPitch}>{c.pitch}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <Bubble text={m.text} bot={m.from === "bot"} />
            )}
          </motion.div>
        ))}
        {thinking && (
          <div className={styles.message} data-from="bot">
            <AITextLoading text={content.thinkingLabel} className={styles.thinking} />
          </div>
        )}
        <AnimatePresence>
          {!asked && (
            <motion.div
              className={styles.starters}
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.2 } }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
            >
              <hr className={styles.startersRule} />
              <div className={styles.suggestions}>
                {suggestions.map((s) => (
                  <button key={s} type="button" className={styles.suggestion} onClick={() => ask(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <form className={styles.composer} onSubmit={onSubmit}>
        <input
          ref={inputRef}
          className={styles.input}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={content.placeholder}
          aria-label={content.placeholder}
        />
        <button type="submit" className={styles.send} disabled={!draft.trim() || thinking} aria-label={content.sendLabel} data-tooltip={content.sendLabel}>
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden>
            <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </form>
    </section>
  );
}

/** A list line: the page's own "• ", or Netra Bot's "- " or "* ". */
const POINT = /^\s*[•*-]\s+/;

/** One message. A bot reply's list lines show as bullets between its sentences. */
function Bubble({ text, bot }: { text: string; bot: boolean }) {
  if (!bot) return <p className={styles.bubble}>{text}</p>;
  if (!text.includes("\n")) {
    return (
      <p className={styles.bubble}>
        <BotText text={text} />
      </p>
    );
  }
  // A run of list lines becomes one list; other lines stay sentences.
  const blocks: (string | string[])[] = [];
  for (const line of text.split("\n")) {
    if (!line.trim()) continue;
    const prev = blocks[blocks.length - 1];
    if (POINT.test(line)) {
      const point = line.replace(POINT, "");
      if (Array.isArray(prev)) prev.push(point);
      else blocks.push([point]);
    } else blocks.push(line);
  }
  return (
    <div className={styles.bubble}>
      {blocks.map((b, i) =>
        Array.isArray(b) ? (
          <ul key={i} className={styles.points}>
            {b.map((item, j) => (
              <li key={j}>
                <BotText text={item} />
              </li>
            ))}
          </ul>
        ) : (
          <p key={i}>
            <BotText text={b} />
          </p>
        ),
      )}
    </div>
  );
}

function BotText({ text }: { text: string }) {
  return (
    <>
      {boldParts(text).map((p, i) => (p.bold ? <strong key={i}>{p.text}</strong> : <span key={i}>{p.text}</span>))}
    </>
  );
}
