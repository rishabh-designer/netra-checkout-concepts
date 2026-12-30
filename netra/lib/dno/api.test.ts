import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const setHeader = vi.fn();
vi.mock("@/services/clientService", () => ({
  RestURL: "https://api.test/",
  setHeader: (...args: unknown[]) => setHeader(...args),
}));

import {
  DnoError,
  buyNetraQuote,
  ensureJourney,
  errorCode,
  getNetraAnswerIds,
  getNetraChatHistory,
  getNetraChatIntro,
  getReport,
  pollNetraQuotes,
  pollPrefill,
  pollReport,
  sendNetraChat,
  startPrefillJourney,
  syncAnswersFromForm,
} from "./api";
import { journeyIdOf, netraGrantOf } from "./journey";

const LEAD = "22222222-2222-4222-8222-222222222222";
const grant = { product: "dno", token: "v1.dno.tok" };
const json = (status: number, body: unknown, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", ...headers } });

let fetchMock: ReturnType<typeof vi.fn>;
beforeEach(() => {
  setHeader.mockReset();
  setHeader.mockImplementation(async (_h: unknown, _t: unknown, opts?: { requireAuth?: boolean }) => {
    if (opts?.requireAuth) return { "X-Signature": "s", Authorization: "Bearer jwt" };
    return { "X-Signature": "s" };
  });
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

const call = (i = 0) => {
  const [url, init] = fetchMock.mock.calls[i] as [string, RequestInit & { headers: Record<string, string> }];
  return { url, method: init.method, headers: init.headers, body: init.body };
};

describe("before OTP", () => {
  it("starts the lead's journey through the gateway with the token", async () => {
    fetchMock.mockResolvedValue(json(201, { journeyId: LEAD, status: "pending_report" }));
    expect(await startPrefillJourney(grant)).toEqual({ journeyId: LEAD });
    const c = call();
    expect(c.url).toBe("https://api.test/netra/dno/pre/journeys");
    expect(c.method).toBe("POST");
    expect(c.headers["X-Netra-Token"]).toBe("v1.dno.tok");
    expect(c.headers["X-Signature"]).toBe("s");
    expect(c.body).toBe("{}");
  });

  it("polls the pre-OTP prefill until it is ready", async () => {
    fetchMock
      .mockResolvedValueOnce(json(200, { status: "pending_report" }))
      .mockResolvedValueOnce(json(200, { status: "failed" }));
    expect(await pollPrefill(grant, LEAD, { everyMs: 1 })).toEqual({ status: "failed" });
    expect(call(0).url).toBe(`https://api.test/netra/dno/pre/journeys/${LEAD}/prefill`);
    expect(call(1).headers["X-Netra-Token"]).toBe("v1.dno.tok");
  });

  it("an expired token ends the poll with netra_token_invalid (no retry)", async () => {
    fetchMock.mockResolvedValue(json(401, { code: "netra_token_invalid" }));
    await expect(pollPrefill(grant, LEAD, { everyMs: 1 })).rejects.toMatchObject({ status: 401, code: "netra_token_invalid" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("a bad product key never reaches the network", async () => {
    await expect(startPrefillJourney({ product: "../x", token: "t" })).rejects.toBeInstanceOf(DnoError);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("after OTP", () => {
  it("starts the customer's journey with the login and the company_uuid", async () => {
    fetchMock.mockResolvedValue(json(200, { journeyId: LEAD, status: "report_ready" }));
    expect(await ensureJourney("dno", "c-1")).toEqual({ journeyId: LEAD });
    const c = call();
    expect(c.url).toBe("https://api.test/netra/dno/journeys");
    expect(c.headers.Authorization).toBe("Bearer jwt");
    expect(JSON.parse(String(c.body))).toEqual({ company_uuid: "c-1" });
  });

  it("without a login: login_required before any request", async () => {
    setHeader.mockRejectedValue(Object.assign(new Error("Authentication required"), { status: 401 }));
    await expect(ensureJourney("dno", "c-1")).rejects.toMatchObject({ status: 401, code: "login_required" });
    await expect(getReport(LEAD, "dno")).rejects.toMatchObject({ code: "login_required" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("reads the report from the product's route (D&O for a journey this tab doesn't know)", async () => {
    fetchMock.mockImplementation(async () => json(200, { status: "ready", reportStatus: "Good", company: { name: "Acme" } }));
    await getReport(LEAD);
    await getReport(LEAD, "cyber");
    expect(call(0).url).toBe(`https://api.test/netra/dno/journeys/${LEAD}/report`);
    expect(call(1).url).toBe(`https://api.test/netra/cyber/journeys/${LEAD}/report`);
  });

  it("report_pending passes through as its code", async () => {
    fetchMock.mockResolvedValue(json(409, { error: "report_pending" }));
    await expect(getReport(LEAD, "dno")).rejects.toMatchObject({ status: 409, code: "report_pending" });
  });

  describe("pollReport", () => {
    const pending = () => json(409, { error: "report_pending" });
    const full = () => json(200, { status: "ready", reportStatus: "Good", company: { name: "Acme" } });

    it("pending, then ready: says pending once, returns the full report", async () => {
      fetchMock.mockResolvedValueOnce(pending()).mockResolvedValueOnce(pending()).mockResolvedValueOnce(full());
      const onPending = vi.fn();
      const out = await pollReport(LEAD, "dno", { everyMs: 1, onPending });
      expect(out).toMatchObject({ status: "ready", healthTier: "Good" });
      expect(onPending).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledTimes(3);
    });

    it("always pending: gives up with a timeout, not an error", async () => {
      fetchMock.mockImplementation(async () => pending());
      expect(await pollReport(LEAD, "dno", { everyMs: 5, forMs: 1 })).toBe("timeout");
    });

    it("an assisted report is returned as it is", async () => {
      fetchMock.mockResolvedValueOnce(pending()).mockResolvedValueOnce(json(200, { message: "assisted" }));
      expect(await pollReport(LEAD, "dno", { everyMs: 1 })).toEqual({ status: "ready", message: "assisted" });
    });

    it("a different error stops the poll", async () => {
      fetchMock.mockResolvedValueOnce(pending()).mockResolvedValueOnce(json(404, { error: "journey_not_found" }));
      await expect(pollReport(LEAD, "dno", { everyMs: 1 })).rejects.toMatchObject({ status: 404 });
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    it("waits out a rate limit", async () => {
      fetchMock.mockResolvedValueOnce(json(429, { code: "rate_limited" }, { "retry-after": "1" })).mockResolvedValueOnce(full());
      expect(await pollReport(LEAD, "dno", { everyMs: 1 })).toMatchObject({ status: "ready" });
    });

    it("stops when the page leaves", async () => {
      fetchMock.mockImplementation(async () => pending());
      const ctl = new AbortController();
      const run = pollReport(LEAD, "dno", { everyMs: 20, signal: ctl.signal });
      setTimeout(() => ctl.abort(), 5);
      await expect(run).rejects.toMatchObject({ name: "AbortError" });
    });
  });

  it("retries a 5xx, then gives up with its code", async () => {
    fetchMock.mockImplementation(async () => json(502, { code: "engine_unavailable" }));
    await expect(getReport(LEAD, "dno")).rejects.toMatchObject({ status: 502, code: "engine_unavailable" });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  }, 10_000);
});

describe("Netra quotes, Buy and Netra Bot", () => {
  const quotesBody = (outcome = "instant") => ({
    quotes: [{ premium: 10500, quote_item_uuid: "qi-1", insurer: { id: 3 }, netra: { insurerKey: "hdfc_ergo", rank: 1, coverageMatchPercent: 90 } }],
    noQuotes: [{ id: 9 }],
    quote_details: { quote_uuid: "q-1" },
    netra: { snapshotId: "S1", outcome, reportStatus: "Good", sumInsuredLimitInr: 50000000 },
  });

  it("saves the site form as the journey's answers with a PUT and the login", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));
    expect(await syncAnswersFromForm("dno", LEAD)).toBeNull();
    const c = call();
    expect(c.url).toBe(`https://api.test/netra/dno/journeys/${LEAD}/answers/from-form`);
    expect(c.method).toBe("PUT");
    expect(c.headers.Authorization).toBe("Bearer jwt");
    expect(c.body).toBe("{}");
  });

  it("an answer the site form can't give comes back as answers_not_mapped (not retried)", async () => {
    fetchMock.mockResolvedValue(json(422, { code: "answers_not_mapped" }));
    await expect(syncAnswersFromForm("dno", LEAD)).rejects.toMatchObject({ status: 422, code: "answers_not_mapped" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("waits while the report is pending, then returns the quotes", async () => {
    fetchMock
      .mockResolvedValueOnce(json(409, { error: "report_pending" }))
      .mockResolvedValueOnce(json(200, quotesBody()));
    const out = await pollNetraQuotes("dno", LEAD, { everyMs: 1 });
    expect(out.netra.outcome).toBe("instant");
    expect(out.quotes).toHaveLength(1);
    expect(call(1).url).toBe(`https://api.test/netra/dno/journeys/${LEAD}/quotes`);
  });

  it("stops waiting with a timeout error", async () => {
    fetchMock.mockImplementation(async () => json(409, { error: "report_pending" }));
    await expect(pollNetraQuotes("dno", LEAD, { everyMs: 5, forMs: 1 })).rejects.toMatchObject({ code: "timeout" });
  });

  it("an assisted outcome is a result, not an error", async () => {
    fetchMock.mockResolvedValue(json(200, { ...quotesBody("assisted"), quotes: [] }));
    expect((await pollNetraQuotes("dno", LEAD, { everyMs: 1 })).netra.outcome).toBe("assisted");
  });

  it("refuses a quotes body without the netra block", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    fetchMock.mockResolvedValue(json(200, { quotes: [], noQuotes: [] }));
    await expect(pollNetraQuotes("dno", LEAD, { everyMs: 1 })).rejects.toMatchObject({ code: "bad_response" });
  });

  it("buys by engine insurer key and reads the next step", async () => {
    fetchMock.mockResolvedValue(
      json(200, { quote_uuid: "q-1", quote_item_uuid: "qi-1", insurerKey: "hdfc_ergo", premium: 10500, isImmediatePurchaseAvailable: true, next: "purchase_flow", company_uuid: "c-1" }),
    );
    expect(await buyNetraQuote("dno", LEAD, "hdfc_ergo")).toEqual({
      quote_uuid: "q-1",
      quote_item_uuid: "qi-1",
      insurerKey: "hdfc_ergo",
      premium: 10500,
      isImmediatePurchaseAvailable: true,
      next: "purchase_flow",
    });
    const c = call();
    expect(c.url).toBe(`https://api.test/netra/dno/journeys/${LEAD}/buy`);
    expect(JSON.parse(String(c.body))).toEqual({ insurer: "hdfc_ergo" });
  });

  it("a quote that changed comes back as quote_not_available", async () => {
    fetchMock.mockResolvedValue(json(409, { code: "quote_not_available" }));
    await expect(buyNetraQuote("dno", LEAD, "hdfc_ergo")).rejects.toMatchObject({ status: 409, code: "quote_not_available" });
  });

  it("sends a Netra Bot message and reads the reply", async () => {
    fetchMock.mockResolvedValue(json(200, { reply: "HDFC ERGO covers defence costs.", policyCards: [{ insurer: "HDFC ERGO", pitch: "Best value" }] }));
    const out = await sendNetraChat("dno", LEAD, "What does HDFC cover?");
    expect(out.reply).toBe("HDFC ERGO covers defence costs.");
    expect(out.policyCards).toEqual([{ insurer: "HDFC ERGO", pitch: "Best value" }]);
    expect(JSON.parse(String(call().body))).toEqual({ message: "What does HDFC cover?" });
  });

  it("a chat limit is a chat_limit_reached error", async () => {
    fetchMock.mockResolvedValue(json(429, { error: "chat_limit_reached" }));
    await expect(sendNetraChat("dno", LEAD, "Hi")).rejects.toMatchObject({ status: 429, code: "chat_limit_reached" });
  });

  it("reads Netra Bot's opening", async () => {
    fetchMock.mockResolvedValue(
      json(200, { botName: "Netra Bot", greeting: "Hi, I'm Netra Bot.", reportStatus: null, suggestedQuestions: ["What does each policy cover?", 3] }),
    );
    await expect(getNetraChatIntro("dno", LEAD)).resolves.toEqual({
      greeting: "Hi, I'm Netra Bot.",
      reportStatus: null,
      suggestedQuestions: ["What does each policy cover?"],
    });
    expect(String(fetchMock.mock.calls[0][0])).toContain(`/netra/dno/journeys/${LEAD}/chat/intro`);
  });

  it("reads the earlier turns, oldest first, skipping unknown roles", async () => {
    fetchMock.mockResolvedValue(
      json(200, {
        messages: [
          { role: "user", text: "Q", createdAt: "2026-12-01T00:00:00Z" },
          { role: "assistant", text: "A", createdAt: "2026-12-01T00:00:00Z" },
          { role: "system", text: "x" },
        ],
      }),
    );
    await expect(getNetraChatHistory("dno", LEAD)).resolves.toEqual([
      { role: "user", text: "Q" },
      { role: "assistant", text: "A" },
    ]);
  });
});

describe("answer ids", () => {
  it("are fetched without a login, once per product, keeping only whole-number ids", async () => {
    fetchMock.mockResolvedValue(
      json(200, { answers: { companyType: { private_limited: [866, "x"] }, colour: { red: [1] } }, limits: { "50000000": 14, "1": -2 } }),
    );
    const first = await getNetraAnswerIds("dno");
    expect(first).toEqual({ answers: { companyType: { private_limited: [866] } }, limits: { "50000000": 14 } });
    expect(await getNetraAnswerIds("dno")).toBe(first);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(call().url).toBe("https://api.test/netra/dno/answer-ids");
    expect(call().headers.Authorization).toBeUndefined();
  });
});

describe("errorCode", () => {
  it("the gateway's code, else the engine's error, else by status", () => {
    expect(errorCode(404, { code: "product_not_supported" })).toBe("product_not_supported");
    expect(errorCode(409, { error: "quotes_not_supported" })).toBe("quotes_not_supported");
    expect(errorCode(401, { statusCode: 401, message: "Token not found" })).toBe("login_required");
    expect(errorCode(429, null)).toBe("rate_limited");
    expect(errorCode(503, "<html>")).toBe("unavailable");
    expect(errorCode(400, {})).toBe("internal");
  });
});

describe("company save", () => {
  const saved = { company: { id: 3 }, leadDetails: { lead_prospect_id: LEAD }, netra: { product: "dno", token: "tok", expiresAt: 1 } };

  it("netraGrantOf: the token for the asked product only", () => {
    expect(netraGrantOf(saved, "dno")).toEqual({ product: "dno", token: "tok" });
    expect(netraGrantOf(saved, "cyber")).toBeNull();
    expect(netraGrantOf(saved, undefined)).toBeNull();
    expect(netraGrantOf({ ...saved, netra: null }, "dno")).toBeNull();
    expect(netraGrantOf({ company: { id: 3 } }, "dno")).toBeNull();
    expect(netraGrantOf({ ...saved, netra: { product: "dno", token: "" } }, "dno")).toBeNull();
  });

  it("journeyIdOf: the lead id", () => {
    expect(journeyIdOf(saved)).toBe(LEAD);
  });
});
