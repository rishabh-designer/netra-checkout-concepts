import { useEffect, useReducer } from "react";

/** The classic form's wait before another code can be asked for. */
const RESEND_AFTER_MS = 5 * 60 * 1000;

/** Seconds until a new code can be sent, counting down from when the last one went (0 = none sent yet, or ready). */
export function useResendIn(sentAt: number, afterMs = RESEND_AFTER_MS): number {
  const [, tick] = useReducer((n: number) => n + 1, 0);
  const left = () => (sentAt ? Math.max(0, Math.ceil((sentAt + afterMs - Date.now()) / 1000)) : 0);
  useEffect(() => {
    if (!sentAt) return;
    const id = window.setInterval(() => {
      tick();
      if (Date.now() >= sentAt + afterMs) window.clearInterval(id);
    }, 1000);
    return () => window.clearInterval(id);
  }, [sentAt, afterMs]);
  // Worked out while rendering, so it's right as soon as a code goes.
  return left();
}
