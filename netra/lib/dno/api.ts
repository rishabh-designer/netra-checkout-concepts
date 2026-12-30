/**
 * Browser client for the site gateway's Netra routes (/netra/{product}/...), which sign each call
 * to the underwriting engine's partner API. The browser never talks to the engine.
 *
 * Before OTP (every product verifies the number on the quotes page), only the prefill runs: the
 * company save (user-company/create-or-update-company, called with `netraProduct`) returns a
 * short-lived token for the lead, sent as X-Netra-Token. After OTP the quotes page starts the
 * logged-in journey (ensureJourney), which reuses the company report the prefill fetched, and
 * reads the report and its PDF with the login.
 *
 * A journey's id is the lead id (leadDetails.lead_prospect_id), before and after OTP.
 */
import { RestURL, setHeader } from "@/services/clientService";
import type {
  CreateJourneyResponse,
  DnoErrorCode,
  NetraAnswerIds,
  ClientReport,
  NetraBuyResponse,
  NetraChatIntro,
  NetraChatReply,
  NetraChatTurn,
  NetraQuotesResponse,
  PrefillResponse,
} from "./types";
import { findJourney } from "./journey";
import {
  BadResponse,
  parseClientReport,
  parseCreateJourney,
  parseNetraBuy,
  parseNetraAnswerIds,
  parseNetraChatHistory,
  parseNetraChatIntro,
  parseNetraChatReply,
  parseNetraQuotes,
  parsePrefillResponse,
} from "./validate";

export class DnoError extends Error {
  constructor(
    readonly status: number,
    readonly code: DnoErrorCode,
    /** Seconds to wait before retrying (from a 429). */
    readonly retryAfter?: number,
  ) {
    super(code);
  }
}

/** The Netra product of journeys saved before products existed. */
export const DEFAULT_NETRA_PRODUCT = "dno";

/** Same error fetch throws on abort; our own waits throw it too. */
const aborted = () => new DOMException("aborted", "AbortError");
export const isAbort = (e: unknown) => (e as { name?: string } | null)?.name === "AbortError";

/** Validates a response body into its typed shape (see validate.ts). */
type Parse<T> = (data: unknown) => T;

interface Call {
  accept?: string;
  signal?: AbortSignal;
  /** A POST with this JSON body (none: an empty object). */
  post?: { body?: unknown };
  /** A PUT with this JSON body (none: an empty object). */
  put?: { body?: unknown };
  /** The pre-OTP token (X-Netra-Token). */
  netraToken?: string;
  /** The login is required: without one, 401 login_required before any request. */
  login?: boolean;
}

// Lowercase letters, digits and dashes only, so a bad key can never reach another gateway path.
const PRODUCT_KEY = /^[a-z0-9-]{1,16}$/;
function base(product: string): string {
  if (!PRODUCT_KEY.test(product)) throw new DnoError(0, "bad_request");
  return `netra/${product}`;
}
const journeyPath = (product: string, id: string, part: string) => `${base(product)}/journeys/${encodeURIComponent(id)}/${part}`;
const preJourneyPath = (product: string, id: string, part: string) => `${base(product)}/pre/journeys/${encodeURIComponent(id)}/${part}`;

/** The code of a failed gateway response: the gateway's `code`, the engine's `error`, else by status. */
export function errorCode(status: number, data: unknown): DnoErrorCode {
  const o = (data && typeof data === "object" ? data : {}) as { code?: unknown; error?: unknown };
  const code = typeof o.code === "string" ? o.code : typeof o.error === "string" ? o.error : null;
  if (code) return code as DnoErrorCode;
  if (status === 401) return "login_required";
  if (status === 429) return "rate_limited";
  return status >= 500 ? "unavailable" : "internal";
}

async function gatewayFetch(path: string, { accept = "application/json", signal, post, put, netraToken, login }: Call): Promise<Response> {
  if (signal?.aborted) throw aborted();
  let site: Record<string, string>;
  try {
    // The site's headers: the open-API signature, and the login when there is one (refreshed if expiring).
    site = (await setHeader({}, "", { requireAuth: !!login })) as Record<string, string>;
  } catch {
    throw new DnoError(401, "login_required");
  }
  const headers: Record<string, string> = { ...site, Accept: accept };
  if (netraToken) headers["X-Netra-Token"] = netraToken;
  let res: Response;
  try {
    const write = put ?? post;
    res = await fetch(`${RestURL}${path}`, {
      method: put ? "PUT" : post ? "POST" : "GET",
      headers,
      body: write ? JSON.stringify(write.body ?? {}) : undefined,
      signal,
    });
  } catch (e) {
    if (isAbort(e)) throw e;
    throw new DnoError(0, "network");
  }
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    const retry = Number(res.headers.get("retry-after"));
    throw new DnoError(res.status, errorCode(res.status, data), Number.isFinite(retry) && retry > 0 ? retry : undefined);
  }
  return res;
}

async function send<T>(path: string, parse: Parse<T>, call: Call): Promise<T> {
  const res = await gatewayFetch(path, call);
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  try {
    return parse(data);
  } catch (e) {
    if (!(e instanceof BadResponse)) throw e;
    console.error(`[netra] ${call.put ? "PUT" : call.post ? "POST" : "GET"} ${path}: ${e.message}`);
    throw new DnoError(res.status, "bad_response");
  }
}

/** Sleep that rejects with AbortError if the signal aborts. */
const wait = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal?.aborted) return reject(aborted());
    const onAbort = () => {
      clearTimeout(id);
      reject(aborted());
    };
    const id = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    signal?.addEventListener("abort", onAbort, { once: true });
  });

/** Retry only server or network failures (status 0 or 5xx), never a 4xx. */
export const retryable = (e: unknown): e is DnoError =>
  e instanceof DnoError && (e.status === 0 || e.status >= 500) && e.code !== "bad_response" && e.code !== "bad_request";

/** A call retried on server or network failures. Starting a journey is safe to repeat: the gateway resumes it. */
async function read<T>(path: () => string, parse: Parse<T>, call: Call = {}, attempts = 3): Promise<T> {
  const target = path();
  for (let i = 1; ; i++) {
    try {
      return await send<T>(target, parse, call);
    } catch (e) {
      if (!retryable(e) || i >= attempts) throw e;
      await wait(800 * i, call.signal);
    }
  }
}

/** The pre-OTP grant: the company save's `netra` field ({ product, token, expiresAt }). */
export interface NetraGrant {
  product: string;
  token: string;
}

/* ---- Before OTP: the prefill ---- */

/** Starts (or resumes) the lead's journey for the prefill; journeyId is the lead id. */
export const startPrefillJourney = (grant: NetraGrant, signal?: AbortSignal): Promise<CreateJourneyResponse> =>
  read(() => `${base(grant.product)}/pre/journeys`, parseCreateJourney, { signal, post: {}, netraToken: grant.token });

/** Details to pre-fill (poll while status is pending_report). */
export const getPrefill = (grant: NetraGrant, id: string, signal?: AbortSignal) =>
  read(() => preJourneyPath(grant.product, id, "prefill"), parsePrefillResponse, { signal, netraToken: grant.token });

const answerIdsCache = new Map<string, Promise<NetraAnswerIds>>();

/** The site's L1 option ids for the engine's answers and limits (no login), fetched once per product per page load. */
export function getNetraAnswerIds(product: string): Promise<NetraAnswerIds> {
  const cached = answerIdsCache.get(product);
  if (cached) return cached;
  const p = read(() => `${base(product)}/answer-ids`, parseNetraAnswerIds);
  answerIdsCache.set(product, p);
  p.catch(() => answerIdsCache.delete(product));
  return p;
}

/* ---- After OTP: the logged-in journey ---- */

/**
 * Starts (or resumes) the signed-in customer's journey for the company (needs the login). After the
 * prefill it is ready at once: the engine reuses the company report.
 */
export const ensureJourney = (product: string, companyUuid: string, signal?: AbortSignal): Promise<CreateJourneyResponse> =>
  read(() => `${base(product)}/journeys`, parseCreateJourney, { signal, post: { body: { company_uuid: companyUuid } }, login: true });

/** A saved journey's product (journeys saved before products existed are D&O). */
const productOf = (id: string) => findJourney(id)?.product ?? DEFAULT_NETRA_PRODUCT;

/** The underwriting engine's company report (a report_pending error until it's generated). Needs the login. */
export const getReport = (id: string, product = productOf(id), signal?: AbortSignal) =>
  read(() => journeyPath(product, id, "report"), parseClientReport, { signal, login: true });

/** Downloads the report PDF (it needs the login header, so a plain link won't do). */
export async function downloadReportPdf(id: string, product = productOf(id)): Promise<void> {
  const res = await gatewayFetch(journeyPath(product, id, "report/pdf"), { accept: "application/pdf", login: true });
  const name = /filename="?([^";]+)"?/.exec(res.headers.get("content-disposition") ?? "")?.[1] ?? "BimaKavach-report.pdf";
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ---- After OTP: answers, quotes, Buy and Netra Bot ---- */

/**
 * Saves the customer's site L1 form as the journey's engine answers: the gateway has the question service
 * translate it by site option id. Unchanged answers are not sent to the engine again, so this is safe to call on
 * every visit. answers_not_mapped: an answer on the form has no engine key (the classic quotes are shown instead).
 */
export const syncAnswersFromForm = (product: string, id: string, signal?: AbortSignal): Promise<null> =>
  read(() => journeyPath(product, id, "answers/from-form"), () => null, { signal, put: {}, login: true });

/** The journey's engine quotes in the site's shape (a report_pending error until the company report is ready). */
export const getNetraQuotes = (product: string, id: string, signal?: AbortSignal): Promise<NetraQuotesResponse> =>
  read(() => journeyPath(product, id, "quotes"), parseNetraQuotes, { signal, login: true });

/**
 * Selects a quote for purchase by its engine insurer key. The gateway re-reads the engine's price: compare the
 * returned premium with the card's. quote_not_available means the quotes changed: reload them.
 */
export const buyNetraQuote = (product: string, id: string, insurerKey: string): Promise<NetraBuyResponse> =>
  send(journeyPath(product, id, "buy"), parseNetraBuy, { post: { body: { insurer: insurerKey } }, login: true });

/** One Netra Bot turn on the quotes page; the engine keeps the conversation. */
export const sendNetraChat = (product: string, id: string, message: string): Promise<NetraChatReply> =>
  send(journeyPath(product, id, "chat"), parseNetraChatReply, { post: { body: { message } }, login: true });

/** Netra Bot's greeting, report status and suggested questions for the journey. */
export const getNetraChatIntro = (product: string, id: string, signal?: AbortSignal): Promise<NetraChatIntro> =>
  read(() => journeyPath(product, id, "chat/intro"), parseNetraChatIntro, { signal, login: true });

/** The journey's earlier Netra Bot turns, so a return visit continues the conversation. */
export const getNetraChatHistory = (product: string, id: string, signal?: AbortSignal): Promise<NetraChatTurn[]> =>
  read(() => journeyPath(product, id, "chat"), parseNetraChatHistory, { signal, login: true });

/**
 * The journey's quotes, waiting every 5s while the company report is being prepared, for up to 2 minutes
 * (then a "timeout" error). Rate limits are waited out; any other error ends the wait.
 */
export async function pollNetraQuotes(
  product: string,
  id: string,
  { everyMs = 5_000, forMs = 120_000, signal }: PollOptions = {},
): Promise<NetraQuotesResponse> {
  const until = Date.now() + forMs;
  for (;;) {
    try {
      return await getNetraQuotes(product, id, signal);
    } catch (e) {
      const pending = e instanceof DnoError && e.code === "report_pending";
      const limited = e instanceof DnoError && e.code === "rate_limited";
      if (!pending && !limited) throw e;
      const pause = limited ? ((e as DnoError).retryAfter ?? 5) * 1000 : everyMs;
      if (Date.now() + pause > until) throw new DnoError(0, "timeout");
      await wait(pause, signal);
    }
  }
}

export interface PollOptions {
  everyMs?: number;
  /** Give up (resolve "timeout") after this long. */
  forMs?: number;
  signal?: AbortSignal;
}

/**
 * The company report, asked every 5s while it is being prepared (report_pending), for up to 2 minutes
 * (then "timeout"). `onPending` runs once, when the first answer is "pending". Rate limits are waited out;
 * any other error ends the wait. The API contract says never poll faster than every 3s.
 */
export async function pollReport(
  id: string,
  product = productOf(id),
  { everyMs = 5_000, forMs = 120_000, signal, onPending }: PollOptions & { onPending?: () => void } = {},
): Promise<ClientReport | "timeout"> {
  const until = Date.now() + forMs;
  let told = false;
  for (;;) {
    if (signal?.aborted) throw aborted();
    try {
      return await getReport(id, product, signal);
    } catch (e) {
      const pending = e instanceof DnoError && e.code === "report_pending";
      const limited = e instanceof DnoError && e.code === "rate_limited";
      if (!pending && !limited) throw e;
      if (pending && !told) {
        told = true;
        onPending?.();
      }
      const pause = limited ? ((e as DnoError).retryAfter ?? 5) * 1000 : everyMs;
      if (Date.now() + pause > until) return "timeout";
      await wait(pause, signal);
    }
  }
}

/**
 * Polls the pre-OTP prefill every 5s until it's no longer pending_report, for up to
 * 2 minutes. The API contract says never poll faster than every 3s.
 */
export async function pollPrefill(
  grant: NetraGrant,
  id: string,
  { everyMs = 5_000, forMs = 120_000, signal }: PollOptions = {},
): Promise<PrefillResponse | "timeout"> {
  const until = Date.now() + forMs;
  for (;;) {
    if (signal?.aborted) throw aborted();
    let next: PrefillResponse | null = null;
    try {
      next = await getPrefill(grant, id, signal);
    } catch (e) {
      // Wait out a rate limit or a server/network failure; any other error ends the poll.
      const limited = e instanceof DnoError && e.code === "rate_limited";
      if (!limited && !retryable(e)) throw e;
      const pause = limited ? ((e as DnoError).retryAfter ?? 5) * 1000 : everyMs;
      if (Date.now() + pause > until) return "timeout";
      await wait(pause, signal);
      continue;
    }
    if (next.status !== "pending_report") return next;
    if (Date.now() + everyMs > until) return "timeout";
    await wait(everyMs, signal);
  }
}
