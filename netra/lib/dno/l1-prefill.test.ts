import { describe, expect, it } from "vitest";
import {
  prefillAnswers,
  suggestedCoverId,
  type L1Question,
} from "./l1-prefill";
import type { CompanyType, Industry, NetraAnswerIds, Prefill, TurnoverBand } from "./types";

/** D&O's L1 questions on dev (question-l1/get-question-list?productId=1), options trimmed to id and text. */
const QUESTIONS: L1Question[] = [
  {
    id: 3,
    section: 1,
    leadSchemaName: "mx_Industry",
    optionType: "industry",
    options: [
      { id: 3068, value: "Agriculture, Food & Allied Products" },
      { id: 3069, value: "Aviation, Aerospace & Defence" },
      { id: 3070, value: "BPO/KPO/Consulting" },
      { id: 3071, value: "Construction & Real Estate" },
      { id: 3072, value: "Digital Marketing/PR Agency" },
      { id: 3073, value: "Education, Research & Training" },
      { id: 3074, value: "Energy & Utilities" },
      { id: 3075, value: "Engineering/Architect" },
      { id: 3076, value: "Finance & Insurance" },
      { id: 3077, value: "Healthcare, Pharma & Life Sciences" },
      { id: 3078, value: "Hospitality, Tourism & Leisure" },
      { id: 3079, value: "HR Consulting & Staffing" },
      { id: 3080, value: "Legal Consultancy" },
      { id: 3081, value: "Logistics & Transport" },
      { id: 3082, value: "Manufacturing & Industrial" },
      { id: 3083, value: "Media, Entertainment & Arts" },
      { id: 3084, value: "Non-Profit, Associations & Social Organizations" },
      { id: 3085, value: "Professional & Consulting Services" },
      { id: 3086, value: "Retail & Wholesale" },
      { id: 3087, value: "Technology, IT & Digital Businesses" },
    ],
  },
  {
    id: 2,
    section: 1,
    leadSchemaName: "mx_Limit_of_Liability",
    optionType: "limitOfLiability",
    options: [
      { id: 522, value: "₹25 Lacs" },
      { id: 523, value: "₹50 Lacs" },
      { id: 524, value: "₹1 Cr" },
      { id: 525, value: "₹2 Cr" },
      { id: 526, value: "₹3 Cr" },
      { id: 527, value: "₹4 Cr" },
      { id: 528, value: "₹5 Cr" },
      { id: 529, value: "₹7.5 Cr" },
      { id: 530, value: "₹8 Cr" },
      { id: 531, value: "₹9 Cr" },
      { id: 532, value: "₹10 Cr" },
      { id: 533, value: "₹12 Cr" },
      { id: 534, value: "₹15 Cr" },
      { id: 535, value: "₹16 Cr" },
      { id: 536, value: "₹18 Cr" },
      { id: 537, value: "₹20 Cr" },
      { id: 538, value: "₹21 Cr" },
      { id: 539, value: "₹24 Cr" },
      { id: 540, value: "₹25 Cr" },
    ],
  },
  {
    id: 4,
    section: 1,
    leadSchemaName: "mx_Annual_Turnover",
    optionType: "annualTurnover",
    options: [
      { id: 157, value: "Up to ₹1 Cr" },
      { id: 158, value: "₹1 Cr to ₹5 Cr" },
      { id: 159, value: "₹5 Cr to ₹50 Cr" },
      { id: 160, value: "₹50 Cr to ₹250 Cr" },
      { id: 161, value: "₹250 Cr to ₹500 Cr" },
      { id: 162, value: "₹500 Cr to ₹700 Cr" },
      { id: 163, value: "₹700 Cr and Above" },
    ],
  },
  {
    id: 195,
    section: 1,
    leadSchemaName: "mx_Company_Type",
    optionType: "custom",
    options: [
      { id: 865, value: "One Person Company" },
      { id: 866, value: "Private Limited Company (PVT. LTD.)" },
      { id: 867, value: "Public Limited Company (PLC)" },
      { id: 868, value: "Limited Liability Partnership (LLP)" },
      { id: 869, value: "Sole Proprietorship" },
      { id: 965, value: "Individual Person" },
    ],
  },
];

const prefill = (over: Partial<Prefill> = {}): Prefill => ({
  companyName: "ACME PRIVATE LIMITED",
  companyType: null,
  typeOfBusiness: null,
  turnoverBand: null,
  turnoverYear: null,
  panMasked: null,
  subsidiaries: null,
  suggestedSumInsuredInr: null,
  sources: { companyType: null, typeOfBusiness: null, turnoverBand: null },
  ...over,
});

const INDUSTRIES: Industry[] = [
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
];
const TYPES: CompanyType[] = [
  "opc",
  "private_limited",
  "public_limited",
  "llp",
  "sole_proprietorship",
  "individual",
];
const BANDS: TurnoverBand[] = [
  "upto_1cr",
  "1_5cr",
  "5_50cr",
  "50_250cr",
  "250_500cr",
  "500_700cr",
  "700cr_plus",
];

/** The backend's id list for the fixture: each engine key to its option id, in the same order as the options. */
const IDS: NetraAnswerIds = {
  answers: {
    industry: Object.fromEntries(INDUSTRIES.map((k, i) => [k, [3068 + i]])),
    companyType: Object.fromEntries(TYPES.map((k, i) => [k, [[865, 866, 867, 868, 869, 965][i]]])),
    turnoverBand: Object.fromEntries(BANDS.map((k, i) => [k, [157 + i]])),
  },
  limits: { "20000000": 525, "5000000": 523 },
};

describe("prefillAnswers", () => {
  it("picks an L1 option for every partner value on the id list", () => {
    for (const typeOfBusiness of INDUSTRIES)
      expect(prefillAnswers(prefill({ typeOfBusiness }), QUESTIONS, IDS)).toHaveLength(1);
    for (const companyType of TYPES)
      expect(prefillAnswers(prefill({ companyType }), QUESTIONS, IDS)).toHaveLength(1);
    for (const turnoverBand of BANDS)
      expect(prefillAnswers(prefill({ turnoverBand }), QUESTIONS, IDS)).toHaveLength(1);
  });

  it("stores the answer as the form does: option id as value, its text as name", () => {
    const [answer] = prefillAnswers(prefill({ typeOfBusiness: "technology_it_digital" }), QUESTIONS, IDS);
    expect(answer).toMatchObject({
      section: 1,
      questionId: 3,
      answer: { id: 3087, value: 3087, name: "Technology, IT & Digital Businesses" },
    });
  });

  it("goes by id, not by text", () => {
    const swapped: NetraAnswerIds = { answers: { companyType: { private_limited: [868] } }, limits: {} };
    const [answer] = prefillAnswers(prefill({ companyType: "private_limited" }), QUESTIONS, swapped);
    expect(answer.answer.name).toBe("Limited Liability Partnership (LLP)");
  });

  it("prefills nothing without the id list, for a key not on it, or for ids that fit several options", () => {
    expect(prefillAnswers(prefill({ companyType: "private_limited" }), QUESTIONS, null)).toEqual([]);
    expect(prefillAnswers(prefill({ companyType: "private_limited" }), QUESTIONS, { answers: {}, limits: {} })).toEqual([]);
    const two: NetraAnswerIds = { answers: { industry: { retail_wholesale: [3086, 3087] } }, limits: {} };
    expect(prefillAnswers(prefill({ typeOfBusiness: "retail_wholesale" }), QUESTIONS, two)).toEqual([]);
    const elsewhere: NetraAnswerIds = { answers: { industry: { retail_wholesale: [3086, 99999] } }, limits: {} };
    expect(prefillAnswers(prefill({ typeOfBusiness: "retail_wholesale" }), QUESTIONS, elsewhere)).toHaveLength(1);
  });

  it("leaves out what the prefill doesn't know", () => {
    expect(prefillAnswers(prefill(), QUESTIONS, IDS)).toEqual([]);
    const got = prefillAnswers(prefill({ companyType: "private_limited", turnoverBand: null }), QUESTIONS, IDS);
    expect(got.map((a) => a.answer.name)).toEqual(["Private Limited Company (PVT. LTD.)"]);
  });

  it("marks only values from MCA records (Probe) as confirmed", () => {
    const got = prefillAnswers(
      prefill({
        companyType: "private_limited",
        typeOfBusiness: "retail_wholesale",
        sources: { companyType: "probe", typeOfBusiness: null, turnoverBand: null },
      }),
      QUESTIONS,
      IDS,
    );
    expect(got.map((a) => [a.answer.name, a.confirmed])).toEqual([
      ["Private Limited Company (PVT. LTD.)", true],
      ["Retail & Wholesale", false],
    ]);
  });

  it("uses the section the question is in now (coverage may have moved)", () => {
    const moved = QUESTIONS.map((q) => (q.leadSchemaName === "mx_Annual_Turnover" ? { ...q, section: 2 } : q));
    expect(prefillAnswers(prefill({ turnoverBand: "5_50cr" }), moved, IDS)[0].section).toBe(2);
  });
});

describe("suggested cover", () => {
  it("is the limit id for that exact amount, or none", () => {
    expect(suggestedCoverId(IDS.limits, 20_000_000)).toBe(525);
    expect(suggestedCoverId(IDS.limits, 5_000_000)).toBe(523);
    expect(suggestedCoverId(IDS.limits, 13_000_000)).toBeUndefined();
    expect(suggestedCoverId(IDS.limits, null)).toBeUndefined();
    expect(suggestedCoverId(undefined, 20_000_000)).toBeUndefined();
  });
});
