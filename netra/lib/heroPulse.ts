/** What the lead form just did, for the hero mark to react to. */
export type HeroPulse = "typing" | "submit";

const listeners = new Set<(pulse: HeroPulse) => void>();

/** Tiny pub/sub: the lead form emits, the hero's product mark reacts. A no-op when nothing listens. */
export function emitHeroPulse(pulse: HeroPulse) {
  listeners.forEach((fn) => fn(pulse));
}

export function onHeroPulse(fn: (pulse: HeroPulse) => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
