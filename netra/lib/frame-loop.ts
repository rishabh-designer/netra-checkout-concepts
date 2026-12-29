export type FrameCallback = (now: number) => void;

const callbacks = new Set<FrameCallback>();
let raf = 0;

function tick(now: number) {
  raf = callbacks.size ? requestAnimationFrame(tick) : 0;
  for (const callback of Array.from(callbacks)) callback(now);
}

/**
 * Runs `callback` every frame on one shared requestAnimationFrame loop, so many
 * bots on a page cost one callback per frame. Returns an unsubscribe function.
 */
export function onFrame(callback: FrameCallback): () => void {
  callbacks.add(callback);
  if (!raf) raf = requestAnimationFrame(tick);
  return () => {
    callbacks.delete(callback);
    if (!callbacks.size && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
}
