/**
 * Maps the D&O prefill (partner API keys) to answers for the site's L1 questions. Options are picked by
 * their id, from the backend's id list for each engine key (GET /netra/{product}/answer-ids); nothing is
 * matched by text. An answer whose key has no id on the list, or more than one option on the question,
 * is left for the customer to pick.
 */
import type { NetraAnswerIds, Prefill } from "./types";

/** An L1 question as the form's context holds it. */
export interface L1Question {
  id: number;
  section: number;
  leadSchemaName?: string;
  optionType?: string;
  options?: L1Option[];
}
export interface L1Option {
  id: number | string;
  value?: string | null;
  displayValue?: string;
  fullName?: string;
  name?: string;
  storedValue?: unknown;
  [key: string]: unknown;
}

/** An answer as the L1 form stores a pick: the option with its id as `value` and its text as `name`. */
export interface L1Answer extends Omit<L1Option, "value"> {
  value: number | string;
  name: string;
}
export interface PrefilledAnswer {
  section: number;
  questionId: number;
  answer: L1Answer;
  /** From the company's MCA records (Probe); otherwise a web guess for the customer to check. */
  confirmed: boolean;
}

export const optionText = (o: L1Option) => String(o.displayValue || o.value || o.fullName || o.name || "");

/** The question's one option among the ids; none, or several, is undefined. */
function pick(question: L1Question | undefined, ids: number[] | undefined) {
  if (!question || !ids?.length) return undefined;
  const found = question.options?.filter((o) => ids.includes(Number(o.id))) ?? [];
  return found.length === 1 ? found[0] : undefined;
}

/** The limit-of-liability option id for the suggested sum insured; undefined if the list has none. */
export function suggestedCoverId(limits: NetraAnswerIds["limits"] | undefined, suggestedInr: number | null | undefined): number | undefined {
  if (!limits || !suggestedInr) return undefined;
  return limits[String(suggestedInr)];
}

/** Answers for the company type, type of business and turnover questions that the prefill knows. */
export function prefillAnswers(prefill: Prefill, questions: L1Question[], ids: NetraAnswerIds | null | undefined): PrefilledAnswer[] {
  if (!ids) return [];
  const by = (schema: string) => questions.find((q) => q.leadSchemaName === schema);
  const { sources } = prefill;
  const { companyType, industry, turnoverBand } = ids.answers;
  const picks: [L1Question | undefined, number[] | undefined, boolean][] = [
    [by("mx_Company_Type"), prefill.companyType ? companyType?.[prefill.companyType] : undefined, sources.companyType === "probe"],
    [by("mx_Industry"), prefill.typeOfBusiness ? industry?.[prefill.typeOfBusiness] : undefined, sources.typeOfBusiness === "probe"],
    [by("mx_Annual_Turnover"), prefill.turnoverBand ? turnoverBand?.[prefill.turnoverBand] : undefined, sources.turnoverBand === "probe"],
  ];
  const out: PrefilledAnswer[] = [];
  for (const [question, optionIds, confirmed] of picks) {
    const option = pick(question, optionIds);
    if (!question || !option) continue;
    out.push({ section: question.section, questionId: question.id, answer: { ...option, value: option.id, name: optionText(option) }, confirmed });
  }
  return out;
}
