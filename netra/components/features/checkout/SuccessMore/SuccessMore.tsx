"use client";

import { useId, useRef, useState, type CSSProperties, type RefObject } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { CheckoutSuccessContent } from "@netra/types/checkout";
import { useRouter } from "next/router";
import { ShoppingBagIcon } from "@netra/components/icons/ShoppingBagIcon";
import { DitherWash } from "@netra/components/ui/DitherWash";
import { NetraBot, type NetraBotHandle } from "@netra/components/ui/NetraBot";
import styles from "./SuccessMore.module.css";
import { ArrowRight } from "@netra/components/icons/ArrowRight";
import { EASE_OUT as EASE } from "@netra/lib/motion";


const riseFrom = (reduced: boolean | null, delay: number) => (i: number) =>
  reduced
    ? {}
    : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, delay: delay + i * 0.08, ease: EASE } };

export interface RmCardProps {
  rm: CheckoutSuccessContent["rm"];
  /** Seconds before the card rises in. */
  delay?: number;
}

/** The Relationship Manager card on the success page. */
export function RmCard({ rm, delay = 0 }: RmCardProps) {
  const rise = riseFrom(useReducedMotion(), delay);
  // Hover or focus pauses the looping light effect.
  const [held, setHeld] = useState(false);
  return (
    <motion.aside
      className={styles.rm}
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
      {...rise(0)}
    >
      {!held && <DitherWash delay={delay + 0.6} duration={1.6} loopGap={1.2} />}
      <div className={styles.rmTop}>
        <div className={styles.rmText}>
          <p className={styles.eyebrow}>{rm.eyebrow}</p>
          <p className={styles.rmName}>{rm.name}</p>
        </div>
        <img loading="lazy" decoding="async" src={rm.photoSrc} alt={rm.name} className={styles.photo} />
      </div>
      {rm.body && <p className={styles.rmBody}>{rm.body}</p>}
      <a href={rm.phoneHref} className={styles.phone}>
        {rm.phone}
        <span className={styles.phoneIcon} style={{ "--icon": `url(${rm.phoneIconSrc})` } as CSSProperties} aria-hidden />
      </a>
    </motion.aside>
  );
}

export interface SuggestionsProps {
  suggestions: CheckoutSuccessContent["suggestions"];
  /** Seconds before the cards rise in. */
  delay?: number;
  /** Lets the page make the bot react to things outside the section too. */
  botRef?: RefObject<NetraBotHandle>;
  /** NetraBot beside the title. Off for a product without Netra. */
  showBot?: boolean;
}

/** Suggested products on the success page. */
export function Suggestions({ suggestions, delay = 0, botRef, showBot = true }: SuggestionsProps) {
  const rise = riseFrom(useReducedMotion(), delay);
  const router = useRouter();
  const open = (href: string) => void router.push(href);
  // Hovering a card triggers its own bot reaction.
  const own = useRef<NetraBotHandle>(null);
  const bot = botRef ?? own;
  // Buttons all share one label, so each points to its card's name for screen readers.
  const cardId = useId();
  return (
    <section className={styles.suggest}>
      <motion.div className={styles.suggestHead} {...rise(0)}>
        <h2 className={styles.suggestTitle}>{suggestions.title}</h2>
        {showBot && <NetraBot ref={bot} state="idle" follow="page" size={44} />}
      </motion.div>
      <ul className={styles.grid}>
        {suggestions.items.map((item, i) => (
          // The whole card is clickable; the button is the keyboard-accessible action.
          <motion.li
            key={item.name}
            className={styles.card}
            onClick={() => open(item.href)}
            onMouseEnter={() => item.botReaction && bot.current?.react(item.botReaction)}
            {...rise(1 + i)}
          >
            <div className={styles.cardHead}>
              <div className={styles.cardText}>
                <p id={`${cardId}-${i}`} className={styles.cardName}>{item.name}</p>
                <p className={styles.cardBody}>{item.body}</p>
                {item.immediate && (
                  <span className={styles.tag} data-tooltip={suggestions.immediateTip}>
                    <ShoppingBagIcon size={10} color="var(--color-success)" />
                    {suggestions.immediateLabel}
                  </span>
                )}
              </div>
              <img loading="lazy" decoding="async" src={item.iconSrc} alt="" aria-hidden className={styles.mark} />
            </div>
            <div className={styles.cardFoot}>
              <button
                type="button"
                className={styles.find}
                aria-describedby={`${cardId}-${i}`}
                onClick={(e) => {
                  e.stopPropagation();
                  open(item.href);
                }}
              >
                {suggestions.ctaLabel}
                <ArrowRight size={14} />
              </button>
            </div>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
