"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DnoError, getNetraAnswerIds, isAbort, pollPrefill, startPrefillJourney, type NetraGrant } from "@netra/lib/dno/api";
import type { NetraAnswerIds, Prefill } from "@netra/lib/dno/types";
import { saveJourney } from "@netra/lib/dno/journey";

export interface DnoPrefillTarget {
  companyId: string;
  cin: string;
  /** The company save's `netra` grant: the product and the pre-OTP token for the lead. */
  grant: NetraGrant;
}

/**
 * ready: finished (with or without a prefill); login: kept for callers, no longer returned (the
 * prefill runs with the pre-OTP token, signed in or not).
 */
export type DnoPrefillStart = "ready" | "login";

/**
 * Waits for the company's prefill before the questions are shown, starting (or resuming) the lead's
 * journey through the gateway with the pre-OTP token. If it fails or times out the questions are
 * shown empty, as for a company without records. The site's option ids for the engine's answers load
 * alongside: without them nothing is prefilled.
 */
export function useDnoPrefill() {
  const [waiting, setWaiting] = useState(false);
  const [prefill, setPrefill] = useState<Prefill>();
  const [answerIds, setAnswerIds] = useState<NetraAnswerIds | null>(null);
  const run = useRef<AbortController | null>(null);

  useEffect(() => () => run.current?.abort(), []);

  const reset = useCallback(() => {
    run.current?.abort();
    run.current = null;
    setWaiting(false);
    setPrefill(undefined);
  }, []);

  const start = useCallback(async (target: DnoPrefillTarget): Promise<DnoPrefillStart> => {
    run.current?.abort();
    const controller = new AbortController();
    run.current = controller;
    setPrefill(undefined);
    setWaiting(true);
    try {
      const ids = getNetraAnswerIds(target.grant.product).catch((e) => {
        console.warn("[netra] no answer ids, so no prefill:", e instanceof DnoError ? e.code : e);
        return null;
      });
      // The gateway resumes the lead's journey for the company, so going back and forth doesn't start another.
      const { journeyId } = await startPrefillJourney(target.grant, controller.signal);
      const known = { companyId: target.companyId, cin: target.cin, product: target.grant.product, journeyId };
      const result = await pollPrefill(target.grant, journeyId, { signal: controller.signal });
      if (controller.signal.aborted) return "ready";
      // Saved only once the API knows the journey, so Quotes doesn't offer a report that isn't there.
      if (result === "timeout") saveJourney(known);
      else if (result.status === "report_ready") {
        const found = await ids;
        if (controller.signal.aborted) return "ready";
        setAnswerIds(found);
        setPrefill(result.prefill);
        saveJourney({ ...known, prefill: result.prefill });
      }
    } catch (e) {
      if (controller.signal.aborted || isAbort(e)) return "ready";
      // Any other failure (an expired token, a product turned off, rate limited): no prefill.
      if (!(e instanceof DnoError)) console.error("[netra] prefill:", e);
    } finally {
      if (!controller.signal.aborted) setWaiting(false);
    }
    return "ready";
  }, []);

  return { waiting, prefill, answerIds, start, reset };
}
