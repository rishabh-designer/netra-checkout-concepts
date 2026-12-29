/** Netra types: the engine's partner API (openapi.yaml), as the site gateway passes it on. */

export type CompanyType = "opc" | "private_limited" | "public_limited" | "llp" | "sole_proprietorship" | "individual";

export type Industry =
  | "agriculture_food"
  | "aviation_aerospace_defence"
  | "bpo_kpo_consulting"
  | "construction_real_estate"
  | "digital_marketing_pr"
  | "education_research_training"
  | "energy_utilities"
  | "engineering_architect"
  | "finance_insurance"
  | "healthcare_pharma_life_sciences"
  | "hospitality_tourism_leisure"
  | "hr_consulting_staffing"
  | "legal_consultancy"
  | "logistics_transport"
  | "manufacturing_industrial"
  | "media_entertainment_arts"
  | "non_profit_associations"
  | "professional_consulting_services"
  | "retail_wholesale"
  | "technology_it_digital";

export type TurnoverBand = "upto_1cr" | "1_5cr" | "5_50cr" | "50_250cr" | "250_500cr" | "500_700cr" | "700cr_plus";

export type HealthTier = "Excellent" | "Good";

export interface Prefill {
  companyName: string;
  companyType: CompanyType | null;
  typeOfBusiness: Industry | null;
  turnoverBand: TurnoverBand | null;
  turnoverYear: string | null;
  panMasked: string | null;
  /** Always null: we must ask the client. */
  subsidiaries: null;
  suggestedSumInsuredInr: number | null;
  sources: { companyType: "probe" | null; typeOfBusiness: "probe" | null; turnoverBand: "probe" | null };
}

/** POST /netra/{product}/pre/journeys and /netra/{product}/journeys: journeyId is the lead id. */
export interface CreateJourneyResponse {
  journeyId: string;
}

export type PrefillResponse =
  | { status: "pending_report" }
  | { status: "failed" }
  | { status: "report_ready"; prefill: Prefill };

export interface ReportFigure {
  label: string;
  /** Display text ("₹49.27 Cr", "4"); null when unknown. */
  value: string | null;
}

export interface ReportCoverItem {
  label: string;
  details: string;
}

/** One insurer's cover at the report's limit, in the engine's (quote) order. */
export interface ReportInsurer {
  insurer: string;
  covered: ReportCoverItem[];
  notCovered: ReportCoverItem[];
  deductibles: string | null;
}

export type ClientReport =
  | { status: "ready"; message: "assisted" }
  | {
      status: "ready";
      healthTier: HealthTier;
      company: {
        name: string;
        incorporationYear: number | null;
        registeredState: string | null;
        companyType: string | null;
        typeOfBusiness: string | null;
      };
      highlights: string[];
      /** Turnover, net worth, paid-up capital and board size. */
      figures: ReportFigure[];
      /** The quotes' limit of liability ("₹2 Cr"). */
      limit: string | null;
      insurers: ReportInsurer[];
      /** The API offers a PDF of this report. */
      hasPdf: boolean;
    };

/**
 * GET /netra/{product}/journeys/:id/quotes: the site's quote shape (as the classic /quotes returns it), each priced
 * quote with the engine's details in `netra`, plus the snapshot's `netra` block. Quotes are kept as the site sends them.
 */
export interface NetraQuotesResponse {
  quotes: unknown[];
  noQuotes: unknown[];
  quote_details: unknown;
  netra: {
    snapshotId: string | null;
    /** assisted: underwriter review; no quote can be bought, whatever prices there are. */
    outcome: "instant" | "assisted";
    reportStatus: string | null;
    sumInsuredLimitInr: number | null;
  };
}

/** Where the site sends the customer after a Netra Buy. */
export type NetraNextStep = "purchase_flow" | "payment_link" | "rm_contact";

/** POST /netra/{product}/journeys/:id/buy: the saved quote item, at the engine's current price. */
export interface NetraBuyResponse {
  quote_uuid: string;
  quote_item_uuid: string;
  insurerKey: string;
  premium: number;
  isImmediatePurchaseAvailable: boolean;
  next: NetraNextStep;
}

/** POST /netra/{product}/journeys/:id/chat: Netra Bot's reply, and the policy cards it names. */
export interface NetraPolicyCard {
  insurer: string;
  pitch: string;
}

export interface NetraChatReply {
  reply: string;
  policyCards: NetraPolicyCard[];
}

/** GET .../chat/intro: Netra Bot's fixed opening (no model call). reportStatus is null while the report is pending. */
export interface NetraChatIntro {
  greeting: string;
  reportStatus: string | null;
  suggestedQuestions: string[];
}

/** GET .../chat: the journey's stored turns, oldest first. */
export interface NetraChatTurn {
  role: "user" | "assistant";
  text: string;
}

/**
 * GET /netra/{product}/answer-ids: per answer field, each engine key's site L1 option ids, and each limit (rupees)
 * with its limit-of-liability option id.
 */
export interface NetraAnswerIds {
  answers: Partial<Record<"companyType" | "industry" | "turnoverBand" | "existingPolicy" | "claimsLast5Years" | "subsidiaryRegion", Record<string, number[]>>>;
  limits: Record<string, number>;
}

/** Netra Bot on the quotes page: one turn, plus the opening and earlier turns once loaded (null and [] until then). */
export interface NetraBotSession {
  ask: (question: string) => Promise<NetraChatReply>;
  intro: NetraChatIntro | null;
  history: NetraChatTurn[];
}

/** Error codes: the engine's (`error`), the site gateway's (`code`), and our own (network, bad_response). */
export type DnoErrorCode =
  | "bad_request"
  | "invalid_client_ref"
  | "idempotency_key_required"
  | "idempotency_key_invalid"
  | "unauthorized"
  | "forbidden"
  | "sandbox_cin_not_allowed"
  | "not_found"
  | "report_pending"
  | "answers_required"
  | "idempotency_in_progress"
  | "payload_too_large"
  | "journey_failed"
  | "idempotency_conflict"
  | "rate_limited"
  | "internal"
  | "unavailable"
  | "quotes_required"
  | "chat_limit_reached"
  | "assistant_unavailable"
  | "login_required"
  /** Gateway: the pre-OTP token is missing, expired or for another lead. */
  | "netra_token_invalid"
  /** Gateway: the product is not on Netra in this environment. */
  | "product_not_supported"
  /** Engine: the engine does not price this product yet (quotes stay classic). */
  | "quotes_not_supported"
  | "journey_not_found"
  | "company_not_allowed"
  | "company_cin_missing"
  | "mobile_required"
  | "lead_unavailable"
  | "user_not_found"
  | "engine_unavailable"
  | "engine_error"
  | "network"
  /** Question service: an answer on the site form has no engine key (NETRA_DNO_ANSWER_IDS). */
  | "answers_not_mapped"
  /** Question service: no completed site form for the customer, product and company. */
  | "site_form_not_found"
  /** Gateway: the question service failed. */
  | "site_quote_failed"
  /** Gateway: the quote can't be bought (assisted, older answers, or its price changed): reload the quotes. */
  | "quote_not_available"
  | "invalid_request"
  | "product_not_found"
  | "product_lookup_failed"
  /** Ours: the report was still being prepared when we stopped waiting. */
  | "timeout"
  /** Ours: the response didn't match the expected shape. */
  | "bad_response";
