import { stepOfQuestion, type ProductStep } from "./product-steps";

/* Which of the site's L1 questions each onboarding screen shows. The classic form asks, validates and saves
   one section at a time (its context's `sectionWiseQuestion`, by place); the design's steps don't always match:
   - a step may ask only part of a section: the section is still saved once, whole, from its last screen;
   - a step may ask several sections: they become one place in the form's list, saved with one Continue.
   A question's id, options and answer never change, and an answer is saved by its question's id. */

/** Custom label, tooltip and place in its step (from the design) by the question's schema name. */
export type L1QuestionCopy = Record<string, { label?: string; tooltip?: string; order?: number }>;

/** The parts of an L1 question needed to place it. */
export interface PlanQuestion {
  id: number;
  /** Its place in the form's list (1-based); as loaded, its own section number. */
  section: number;
  /** Its section number on the site, once `section` has become its place. */
  ownSection?: number;
  sequence: number;
  questionLabel?: string;
  questionType?: string;
  toolTip?: string | null;
  leadSchemaName?: string;
  optionType?: string;
  isOptional?: boolean;
  enableWhenParentAnswerIs?: unknown;
  children?: PlanQuestion[];
  options?: { id: number; sequence?: number }[];
  l1_question_group?: { id: number | string } | null;
}

export interface PlanScreen {
  /** Index into the plan's `labels`. */
  step: number;
  /** The section of the form's list it belongs to (1-based). */
  place: number;
  questions: PlanQuestion[];
}

export interface QuestionPlan {
  /** The steps that ask something, in order (all of them until the questions are in). */
  labels: string[];
  /** The form's sections: what each save sends, in order. */
  sections: PlanQuestion[][];
  screens: PlanScreen[];
}

const COVERAGE = "limitOfLiability";
const ownSection = (q: PlanQuestion) => q.ownSection ?? q.section;

/** Applies the custom label/tooltip to a question, if it has one. */
function inDesignWords(q: PlanQuestion, copy: L1QuestionCopy): PlanQuestion {
  const words = q.leadSchemaName ? copy[q.leadSchemaName] : undefined;
  if (!words) return q;
  const questionLabel = words.label ?? q.questionLabel;
  const toolTip = words.tooltip ?? q.toolTip;
  return questionLabel === q.questionLabel && toolTip === q.toolTip ? q : { ...q, questionLabel, toolTip };
}

/** Puts the questions the design orders in its order, in the places they take up; the others keep theirs. */
function inDesignOrder(questions: PlanQuestion[], step: ProductStep, copy: L1QuestionCopy): PlanQuestion[] {
  const orderOf = (q: PlanQuestion) => {
    const given = q.leadSchemaName ? copy[q.leadSchemaName]?.order : undefined;
    if (given !== undefined) return given;
    const at = step.order?.findIndex((words) => words.test(q.questionLabel ?? "")) ?? -1;
    return at >= 0 ? at : undefined;
  };
  const wanted = questions.filter((q) => orderOf(q) !== undefined).sort((a, b) => (orderOf(a) ?? 0) - (orderOf(b) ?? 0));
  return questions.map((q) => (orderOf(q) === undefined ? q : wanted.shift()!));
}

/** The form draws groups by id, numbers first; as names they keep the order they're asked in. */
const namedGroup = ({ l1_question_group: group }: PlanQuestion) => (typeof group?.id === "number" ? { l1_question_group: { ...group, id: `group-${group.id}` } } : {});

/** Lays the product's questions out over its steps. Planning a plan's own `sections` again changes nothing. */
export function planQuestions(loaded: PlanQuestion[][], steps: ProductStep[], copy: L1QuestionCopy = {}): QuestionPlan {
  const questions = loaded.flat().map((q) => inDesignWords(q, copy));
  if (!questions.length) return { labels: steps.map((s) => s.label), sections: [], screens: [] };

  const asked: PlanQuestion[][] = steps.map(() => []);
  questions.forEach((q) => asked[stepOfQuestion(steps, { ...q, section: ownSection(q) })].push(q));

  // Coverage goes to its step: the one that says so, else last thing in the last one (from Business, on the site).
  const first = Math.min(...questions.map(ownSection));
  const coverage = questions.find((q) => q.optionType === COVERAGE && ownSection(q) === first);
  const from = coverage ? asked.findIndex((list) => list.includes(coverage)) : -1;
  const named = steps.findIndex((s) => s.coverage);
  const to = named >= 0 ? named : asked.reduce((last, list, i) => (list.length ? i : last), 0);
  const moved = coverage && from !== to && asked[from].length > 1 ? coverage : undefined;
  if (moved) asked[from] = asked[from].filter((q) => q !== moved);

  // The screens: one per step, or one per section for a step that keeps them apart.
  const drafts: { step: number; questions: PlanQuestion[]; owns: Set<number> }[] = [];
  asked.forEach((list, step) => {
    const sorted = [...list].sort((a, b) => ownSection(a) - ownSection(b) || a.sequence - b.sequence);
    const groups = steps[step].apart ? [...new Set(sorted.map(ownSection))].map((n) => sorted.filter((q) => ownSection(q) === n)) : [sorted];
    if (moved && step === to) groups[groups.length - 1] = [...(groups[groups.length - 1] ?? []), moved];
    groups
      .filter((g) => g.length)
      .forEach((g) => drafts.push({ step, questions: inDesignOrder(g, steps[step], copy), owns: new Set(g.filter((q) => q !== moved).map(ownSection)) }));
  });

  // Screens that share one of the site's sections save together; every other screen saves on its own.
  const sections: PlanQuestion[][] = [];
  const screens: PlanScreen[] = [];
  const used = [...new Set(drafts.map((d) => d.step))];
  drafts.forEach((draft, i) => {
    const shares = i > 0 && [...draft.owns].some((n) => drafts[i - 1].owns.has(n));
    if (!shares) sections.push([]);
    const place = sections.length;
    const section = sections[place - 1];
    const placed = draft.questions.map((q) => {
      // The form sorts a section by sequence, so it has to rise in the order shown.
      const sequence = Math.max(q.sequence, (section[section.length - 1]?.sequence ?? -Infinity) + 1);
      const inPlace = q.section === place && q.sequence === sequence && typeof q.l1_question_group?.id !== "number";
      const next = inPlace ? q : { ...q, section: place, ownSection: ownSection(q), sequence, ...namedGroup(q) };
      section.push(next);
      return next;
    });
    screens.push({ step: used.indexOf(draft.step), place, questions: placed });
  });
  return { labels: used.map((s) => steps[s].label), sections, screens };
}

/** Whether two section lists hold the same question objects in the same order. */
export function sameSections(a: PlanQuestion[][], b: PlanQuestion[][]): boolean {
  return a.length === b.length && a.every((s, i) => sameQuestions(s, b[i]));
}
export function sameQuestions(a: PlanQuestion[], b: PlanQuestion[]): boolean {
  return a.length === b.length && a.every((q, i) => q === b[i]);
}

/** The form's answers: by section place, then question id. */
export type PlanAnswers = Record<string, Record<string, unknown> | undefined>;

/** Each question's place (its follow-ups' too), by id. */
export function placesOf(sections: PlanQuestion[][]): Map<string, string> {
  const places = new Map<string, string>();
  const add = (q: PlanQuestion, place: string) => {
    places.set(String(q.id), place);
    q.children?.forEach((c) => add(c, place));
  };
  sections.forEach((s, i) => s.forEach((q) => add(q, String(i + 1))));
  return places;
}

/**
 * A returning customer's saved answers load under the site's section numbers; the form reads them by place.
 * Moves each to its question's place (a freshly loaded answer replaces the one there). Same object back when
 * nothing moves.
 */
export function answersInPlace(answers: PlanAnswers, places: Map<string, string>): PlanAnswers {
  const astray = Object.entries(answers).flatMap(([at, given]) =>
    Object.keys(given ?? {})
      .filter((id) => (places.get(id) ?? at) !== at)
      .map((id) => ({ id, at, to: places.get(id)! })),
  );
  if (!astray.length) return answers;
  const next: PlanAnswers = Object.fromEntries(Object.entries(answers).map(([at, given]) => [at, { ...given }]));
  astray.forEach(({ id, at }) => delete next[at]![id]);
  astray.forEach(({ id, at, to }) => {
    next[to] = { ...next[to], [id]: answers[at]![id] };
  });
  return next;
}

interface GivenAnswer {
  name?: unknown;
  value?: unknown;
}

const isEmpty = (answer: GivenAnswer | null | undefined) => {
  const { name, value } = answer ?? {};
  return (!name && !value) || (typeof name === "object" && name !== null && !Object.values(name).some(Boolean));
};

/** Whether a required question (or a follow-up its answer opens) is still to be answered, by the form's own rule. */
function isUnanswered(question: PlanQuestion, given: Record<string, unknown>): boolean {
  const answer = given[question.id] as GivenAnswer | null | undefined;
  if (isEmpty(answer)) return !question.isOptional;
  // eslint-disable-next-line eqeqeq -- as the form compares them (ids come as text or numbers)
  return !!question.children?.some((c) => c.enableWhenParentAnswerIs == answer?.value && isUnanswered(c, given));
}

/** Whether a screen still needs an answer: a required one, or one at least of its value cards (Fire's Building, Content, Stock). */
export function needsAnswers(questions: PlanQuestion[], given: Record<string, unknown> = {}): boolean {
  const cards = questions.filter((q) => q.questionType === "fire-component");
  if (cards.length && cards.every((q) => isEmpty(given[q.id] as GivenAnswer))) return true;
  return questions.some((q) => isUnanswered(q, given));
}
