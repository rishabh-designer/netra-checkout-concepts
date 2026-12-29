"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { QuotesChatContent } from "@netra/types/quotesPage";
import { answerQuotesQuestion, type QuotesChatContext } from "@netra/lib/quotes-chat";
import { DnoError } from "@netra/lib/dno/api";
import { DNO_COPY } from "@netra/lib/dno/copy";
import type { NetraBotSession, NetraChatTurn, NetraPolicyCard } from "@netra/lib/dno/types";

export interface ChatMessage {
  id: number;
  from: "bot" | "you";
  text: string;
  /** Netra Bot: the policies its answer talks about. */
  cards?: NetraPolicyCard[];
}

/** Owned by the page so the conversation survives the drawer closing. */
export interface QuotesChatSession {
  messages: ChatMessage[];
  thinking: boolean;
  /** Adds the question to the log; the answer follows after a short delay. */
  ask: (text: string) => void;
}

/** Delay before the bot answers. */
const THINK_MS = 700;

const fromTurns = (turns: NetraChatTurn[]): ChatMessage[] =>
  turns.map((t, i) => ({ id: -(i + 1), from: t.role === "user" ? "you" : "bot", text: t.text }));

/**
 * Conversation state for the Quotes page chat. Lives in QuotesView so closing the
 * drawer (which unmounts the chat) loses nothing. With `netra` (Netra quotes on the
 * page) Netra Bot answers through the gateway, opens with its own greeting and picks up
 * the journey's earlier turns; if it can't answer, the page's own answer is used.
 */
export function useQuotesChat(content: QuotesChatContent, context: QuotesChatContext, netra?: NetraBotSession): QuotesChatSession {
  // Built from the current context on every render: quotes load after the first
  // render, and an early greeting would say "0 quotes".
  const count = context.quotes.length;
  const localGreeting = (count ? content.greeting : content.greetingNoQuotes ?? content.greeting)
    .replace("{count}", String(count))
    .replace("{company}", context.company);
  const greetingText = netra?.intro?.greeting ?? localGreeting;
  const greeting = useMemo<ChatMessage>(() => ({ id: 0, from: "bot", text: greetingText }), [greetingText]);
  const [log, setLog] = useState<ChatMessage[]>([]);
  // Earlier turns arrive after the page loads; taken only before the customer asks anything here.
  const [past, setPast] = useState<ChatMessage[]>([]);
  const history = netra?.history;
  const asked = useRef(false);
  useEffect(() => {
    if (!asked.current) setPast(history ? fromTurns(history) : []);
  }, [history]);
  const messages = useMemo(() => [greeting, ...past, ...log], [greeting, past, log]);
  const [thinking, setThinking] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  // Read the latest page data when the answer is composed, not when the question was asked.
  const latest = useRef({ content, context });
  const netraRef = useRef(netra);
  useEffect(() => {
    latest.current = { content, context };
    netraRef.current = netra;
  });
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const busy = useRef(false);
  const ask = useCallback((text: string) => {
    const question = text.trim();
    if (!question || busy.current) return;
    busy.current = true;
    asked.current = true;
    setLog((m) => [...m, { id: m.length + 1, from: "you", text: question }]);
    setThinking(true);
    const answer = (reply: string, cards?: NetraPolicyCard[]) => {
      setLog((m) => [...m, { id: m.length + 1, from: "bot", text: reply, ...(cards?.length ? { cards } : {}) }]);
      setThinking(false);
      busy.current = false;
    };
    const local = () => {
      const { content: c, context: ctx } = latest.current;
      return answerQuotesQuestion(question, ctx, c.replies);
    };
    const bot = netraRef.current;
    if (bot) {
      bot.ask(question).then(
        (r) => answer(r.reply, r.policyCards),
        (e) => {
          if (e instanceof DnoError && e.code === "chat_limit_reached") answer(DNO_COPY.chat.limitReached);
          else if (e instanceof DnoError && e.code === "rate_limited") answer(DNO_COPY.chat.busy);
          else answer(local());
        },
      );
      return;
    }
    timer.current = window.setTimeout(() => answer(local()), THINK_MS);
  }, []);

  return { messages, thinking, ask };
}
