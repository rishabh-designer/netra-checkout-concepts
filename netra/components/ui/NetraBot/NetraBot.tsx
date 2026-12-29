"use client";

import { useEffect, useImperativeHandle, useMemo, useRef, useState, forwardRef } from "react";
import { Sparks } from "@netra/components/ui/Sparks";
import { getNetraBotDefinition } from "@netra/lib/api/netrabot";
import { resolveBase, useNetraBotPlayer } from "@netra/lib/hooks/useNetraBotPlayer";
import { useOnScreen } from "@netra/lib/hooks/useOnScreen";
import { usePointerTarget } from "@netra/lib/hooks/usePointerTarget";
import { sampleDirector, startDirector } from "@netra/lib/netrabot/director";
import { HELD_ANIMATION_KEY, withHeldExpression } from "@netra/lib/netrabot/edit";
import type { BotDefinition } from "@netra/types/netrabot";
import { BotSvg, type BotSvgHandle } from "./BotSvg";
import styles from "./NetraBot.module.css";

export interface NetraBotHandle {
  /** Play an animation once ("nodYes", "celebrate", "oops"...), then go back to `state`. */
  react(animation: string): void;
}

export interface NetraBotProps {
  /** The resting animation: "idle", "listening", "thinking", "answering", "reading"... */
  state?: string;
  /** Hold a saved face instead of an animation (it still blinks and moves a little). */
  expression?: string;
  /** CSS size of the square (number = px). */
  size?: number | string;
  /** Pass a definition to skip the fetch (the studio does). */
  definition?: BotDefinition;
  paused?: boolean;
  /** off: looks ahead; page: looks at the pointer wherever it is on the page. */
  follow?: "off" | "page";
  /** Set it to animate presence: true plays `enter`, false plays `exit` and stays gone. Omit and the bot is simply there. */
  visible?: boolean;
  /** How it appears, e.g. "blurRise", "ditherBuild", "sparkPop", "peekUp", "dropIn". */
  enter?: string;
  /** How it disappears, e.g. "blurAway", "ditherOut", "poof", "duckDown", "flyUp". */
  exit?: string;
  onEntered?: () => void;
  /** Called after the exit animation ends (safe to unmount here). */
  onExited?: () => void;
  /** Sparks and other step effects. Defaults to on at 40px and up. */
  effects?: boolean;
  className?: string;
  /** Accessible name. Omit when the bot sits beside text that already says what it is. */
  label?: string;
}

const DEFAULT_ENTER = "blurRise";
const DEFAULT_EXIT = "blurAway";
const EFFECTS_MIN_SIZE = 40;
const SPARK_COUNT = 12;
/** Spark travel, as a share of the bot's size. */
const SPARK_REACH: [number, number] = [0.45, 1.05];

/* One fetch shared by every NetraBot on the page; a failed one is retried by the next bot to mount. */
let definitionRequest: Promise<BotDefinition> | null = null;
const loadDefinition = () =>
  (definitionRequest ??= getNetraBotDefinition().catch((error: unknown) => {
    definitionRequest = null;
    throw error;
  }));

/** The animated BimaNetra assistant. Change `state` to switch animation; call `ref.react(name)` for a one-off. */
export const NetraBot = forwardRef<NetraBotHandle, NetraBotProps>(function NetraBot({ state = "idle", expression, size = 24, definition, paused, follow = "off", visible, enter, exit, onEntered, onExited, effects, className, label }, ref) {
  const [fetched, setFetched] = useState<BotDefinition | null>(null);
  const handle = useRef<BotSvgHandle>(null);
  const [svg, setSvg] = useState<SVGSVGElement | null>(null);
  const [burst, setBurst] = useState(0);
  const pointer = usePointerTarget({ scope: follow, element: svg });
  const onScreen = useOnScreen(svg);
  const loaded = definition ?? fetched;
  const active = useMemo(
    () => (loaded && expression ? withHeldExpression(loaded, expression) : loaded),
    [loaded, expression]
  );
  const base = expression && active?.animations[HELD_ANIMATION_KEY] ? HELD_ANIMATION_KEY : state;
  const presence = visible !== undefined;
  const enterKey = presence ? (enter ?? DEFAULT_ENTER) : null;
  const exitKey = presence ? (exit ?? DEFAULT_EXIT) : null;
  const effectsOn = effects ?? (typeof size === "number" && size >= EFFECTS_MIN_SIZE);

  useEffect(() => {
    if (definition) return;
    let cancelled = false;
    loadDefinition().then(
      (next) => {
        if (!cancelled) setFetched(next);
      },
      // On failure, keep the empty frame so the layout stays intact.
      (error: unknown) => console.warn("[NetraBot] definition failed to load", error)
    );
    return () => {
      cancelled = true;
    };
  }, [definition]);

  const player = useNetraBotPlayer({
    definition: active,
    animation: base,
    paused,
    active: onScreen,
    visible: visible ?? true,
    enter: enterKey,
    exit: exitKey,
    getGaze: () => pointer.current,
    getHandles: () => [handle.current],
    onEvent: (event) => {
      if (event.type === "step" && event.step.effect === "sparks" && effectsOn) setBurst((n) => n + 1);
      else if (event.type === "entered") onEntered?.();
      else if (event.type === "exited") onExited?.();
    },
  });

  useImperativeHandle(ref, () => ({ react: player.react }));

  // Paint the first animation frame up front so a bot that is about to appear doesn't flash.
  const first = useMemo(() => {
    if (!active) return null;
    const resolved = resolveBase(active, base);
    if (!resolved) return null;
    const started = startDirector(
      active,
      {
        base: resolved,
        restartToken: 0,
        visible: visible ?? true,
        enter: enterKey && active.animations[enterKey] ? enterKey : null,
        exit: exitKey && active.animations[exitKey] ? exitKey : null,
        reaction: null,
        enterToken: 0,
        replayGapMs: null,
      },
      0,
      null
    );
    return sampleDirector(active, started.state, 0);
    // Only the first paint uses this; later frames come from the player.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  if (!active || !first) return <span className={styles.frame} style={{ width: size, height: size }} aria-hidden />;
  const reach = typeof size === "number" ? size : 0;
  return (
    <span className={styles.frame} style={{ width: size, height: size }}>
      <BotSvg
        ref={handle}
        svgRef={setSvg}
        definition={active}
        size={size}
        initial={first.expression}
        initialBlank={first.blank}
        className={className}
        label={label}
      />
      {burst > 0 && effectsOn && (
        <Sparks key={burst} count={SPARK_COUNT} distance={[reach * SPARK_REACH[0], reach * SPARK_REACH[1]]} />
      )}
    </span>
  );
});
