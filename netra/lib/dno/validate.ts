/**
 * Validates D&O API responses where they enter the app (lib/dno/api.ts) instead of casting:
 * - an unknown status throws BadResponse;
 * - an unknown enum value becomes null (the question is left for the user).
 */
import type {
  ClientReport,
  CompanyType,
  CreateJourneyResponse,
  HealthTier,
  Industry,
  NetraAnswerIds,
  NetraBuyResponse,
  NetraChatIntro,
  NetraChatReply,
  NetraChatTurn,
  NetraNextStep,
  NetraQuotesResponse,
  Prefill,
  PrefillResponse,
  ReportCoverItem,
  ReportFigure,
  ReportInsurer,
  TurnoverBand,
} from "./types";

export class BadResponse extends Error {}

type Obj = Record<string, unknown>;

const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const obj = (v: unknown, what: string): Obj => {
  if (!isObj(v)) throw new BadResponse(`${what}: not an object`);
  return v;
};
const str = (v: unknown): string | null => (typeof v === "string" ? v : null);
const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const oneOf = <T extends string>(values: readonly T[]) => (v: unknown): T | null =>
  typeof v === "string" && (values as readonly string[]).includes(v) ? (v as T) : null;

/* API enums (types.ts); unknown values become null. */
const companyType = oneOf<CompanyType>(["opc", "private_limited", "public_limited", "llp", "sole_proprietorship", "individual"]);
const industry = oneOf<Industry>([
  "agriculture_food",
  "aviation_aerospace_defence",
  "bpo_kpo_consulting",
  "construction_real_estate",
  "digital_marketing_pr",
  "education_research_training",
  "energy_utilities",
  "engineering_architect",
  "finance_insurance",
  "healthcare_pharma_life_sciences",
  "hospitality_tourism_leisure",
  "hr_consulting_staffing",
  "legal_consultancy",
  "logistics_transport",
  "manufacturing_industrial",
  "media_entertainment_arts",
  "non_profit_associations",
  "professional_consulting_services",
  "retail_wholesale",
  "technology_it_digital",
]);
const turnoverBand = oneOf<TurnoverBand>(["upto_1cr", "1_5cr", "5_50cr", "50_250cr", "250_500cr", "500_700cr", "700cr_plus"]);
const healthTier = oneOf<HealthTier>(["Excellent", "Good"]);
const probe = (v: unknown) => (v === "probe" ? "probe" : null);

function parsePrefill(v: unknown): Prefill {
  const o = obj(v, "prefill");
  const sources = isObj(o.sources) ? o.sources : {};
  return {
    companyName: str(o.companyName) ?? "",
    companyType: companyType(o.companyType),
    typeOfBusiness: industry(o.typeOfBusiness),
    turnoverBand: turnoverBand(o.turnoverBand),
    turnoverYear: str(o.turnoverYear),
    panMasked: str(o.panMasked),
    subsidiaries: null,
    suggestedSumInsuredInr: num(o.suggestedSumInsuredInr),
    sources: { companyType: probe(sources.companyType), typeOfBusiness: probe(sources.typeOfBusiness), turnoverBand: probe(sources.turnoverBand) },
  };
}

export function parseCreateJourney(v: unknown): CreateJourneyResponse {
  const o = obj(v, "journey");
  if (typeof o.journeyId !== "string" || !o.journeyId) throw new BadResponse("journey: no journeyId");
  return { journeyId: o.journeyId };
}

export function parsePrefillResponse(v: unknown): PrefillResponse {
  const o = obj(v, "prefill response");
  if (o.status === "pending_report" || o.status === "failed") return { status: o.status };
  if (o.status === "report_ready") return { status: "report_ready", prefill: parsePrefill(o.prefill) };
  throw new BadResponse(`prefill status: ${String(o.status)}`);
}

/**
 * The engine's client report. It reads `reportStatus` ("Good", or "Need more data for review" for the assisted
 * report); older engines sent `healthTier`. Figures, cover items and insurers that aren't well formed are dropped.
 */
const figure = (v: unknown): ReportFigure | null => {
  if (!isObj(v) || !str(v.label)) return null;
  return { label: str(v.label) as string, value: str(v.value) || null };
};

const coverItems = (v: unknown): ReportCoverItem[] =>
  list(v).flatMap((i) => (isObj(i) && str(i.label) ? [{ label: str(i.label) as string, details: str(i.details) ?? "" }] : []));

const insurer = (v: unknown): ReportInsurer | null => {
  if (!isObj(v) || !str(v.insurer)) return null;
  return { insurer: str(v.insurer) as string, covered: coverItems(v.covered), notCovered: coverItems(v.notCovered), deductibles: str(v.deductibles) || null };
};

const present = <T,>(v: T | null): v is T => v !== null;

export function parseClientReport(v: unknown): ClientReport {
  const o = obj(v, "report");
  const tier = o.reportStatus === "Good" ? "Good" : healthTier(o.healthTier);
  // No tier (or one we don't know): the assisted report.
  if (o.message === "assisted" || !tier) return { status: "ready", message: "assisted" };
  const c = isObj(o.company) ? o.company : {};
  return {
    status: "ready",
    healthTier: tier,
    company: {
      name: str(c.name) ?? "",
      incorporationYear: num(c.incorporationYear),
      registeredState: str(c.registeredState),
      companyType: str(c.companyType),
      typeOfBusiness: str(c.typeOfBusiness),
    },
    highlights: list(o.highlights).filter((h): h is string => typeof h === "string"),
    figures: list(o.figures).map(figure).filter(present),
    limit: str(o.limit) || null,
    insurers: list(o.insurers).map(insurer).filter(present),
    hasPdf: typeof o.pdfPath === "string" && o.pdfPath !== "",
  };
}

export function parseNetraQuotes(v: unknown): NetraQuotesResponse {
  const o = obj(v, "quotes");
  if (!Array.isArray(o.quotes) || !Array.isArray(o.noQuotes)) throw new BadResponse("quotes: no quotes or noQuotes list");
  const n = obj(o.netra, "quotes.netra");
  if (n.outcome !== "instant" && n.outcome !== "assisted") throw new BadResponse(`quotes outcome: ${String(n.outcome)}`);
  return {
    quotes: o.quotes,
    noQuotes: o.noQuotes,
    quote_details: o.quote_details ?? null,
    netra: {
      snapshotId: str(n.snapshotId),
      outcome: n.outcome,
      reportStatus: str(n.reportStatus),
      sumInsuredLimitInr: num(n.sumInsuredLimitInr),
    },
  };
}

const nextStep = oneOf<NetraNextStep>(["purchase_flow", "payment_link", "rm_contact"]);

export function parseNetraBuy(v: unknown): NetraBuyResponse {
  const o = obj(v, "buy");
  const next = nextStep(o.next);
  const premium = num(o.premium);
  if (!str(o.quote_uuid) || !str(o.quote_item_uuid) || !str(o.insurerKey) || premium === null || premium <= 0 || !next) {
    throw new BadResponse("buy: missing quote, item, insurer, premium or next step");
  }
  return {
    quote_uuid: o.quote_uuid as string,
    quote_item_uuid: o.quote_item_uuid as string,
    insurerKey: o.insurerKey as string,
    premium,
    isImmediatePurchaseAvailable: o.isImmediatePurchaseAvailable === true,
    next,
  };
}

const ids = (v: unknown) => list(v).filter((n): n is number => typeof n === "number" && Number.isInteger(n) && n > 0);

export function parseNetraAnswerIds(v: unknown): NetraAnswerIds {
  const o = obj(v, "answer ids");
  const a = obj(o.answers, "answer ids.answers");
  const answers: NetraAnswerIds["answers"] = {};
  for (const field of ["companyType", "industry", "turnoverBand", "existingPolicy", "claimsLast5Years", "subsidiaryRegion"] as const) {
    if (!isObj(a[field])) continue;
    answers[field] = Object.fromEntries(Object.entries(a[field] as Record<string, unknown>).map(([k, v]) => [k, ids(v)]));
  }
  const limits: Record<string, number> = {};
  for (const [k, v] of Object.entries(isObj(o.limits) ? o.limits : {})) if (ids([v]).length) limits[k] = v as number;
  return { answers, limits };
}

export function parseNetraChatIntro(v: unknown): NetraChatIntro {
  const o = obj(v, "chat intro");
  if (typeof o.greeting !== "string" || !o.greeting) throw new BadResponse("chat intro: no greeting");
  return {
    greeting: o.greeting,
    reportStatus: str(o.reportStatus),
    suggestedQuestions: list(o.suggestedQuestions).filter((q): q is string => typeof q === "string" && q !== ""),
  };
}

export function parseNetraChatHistory(v: unknown): NetraChatTurn[] {
  const o = obj(v, "chat history");
  return list(o.messages)
    .filter(isObj)
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.text === "string" && m.text !== "")
    .map((m) => ({ role: m.role as NetraChatTurn["role"], text: m.text as string }));
}

export function parseNetraChatReply(v: unknown): NetraChatReply {
  const o = obj(v, "chat");
  if (typeof o.reply !== "string" || !o.reply) throw new BadResponse("chat: no reply");
  const cards = list(o.policyCards)
    .filter(isObj)
    .map((c) => ({ insurer: str(c.insurer) ?? "", pitch: str(c.pitch) ?? "" }))
    .filter((c) => c.insurer);
  return { reply: o.reply, policyCards: cards };
}
