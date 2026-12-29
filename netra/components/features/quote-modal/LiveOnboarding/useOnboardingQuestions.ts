"use client";

import { useCallback, useContext, useEffect, useMemo, useRef } from "react";
import L1QuestionContext from "@/ContextAPI/L1Question";
import { suggestedCoverId } from "@netra/lib/dno/l1-prefill";
import type { NetraAnswerIds } from "@netra/lib/dno/types";
import type { PredictionMemo, SumInsuredCopy, SumInsuredPrediction } from "./SumInsuredPrediction";

/** Custom label, tooltip and place in its step (from the design) by the question's schema name. */
export type L1QuestionCopy = Record<string, { label?: string; tooltip?: string; order?: number }>;

/** The parts of an L1 question needed to move it between sections. */
export interface L1Question {
  id: number;
  section: number;
  sequence: number;
  questionLabel?: string;
  toolTip?: string | null;
  leadSchemaName?: string;
  optionType?: string;
  options?: { id: number; sequence?: number }[];
}
type L1Answers = Record<string, Record<string, unknown> | undefined>;

const COVERAGE = "limitOfLiability";

/** Moves the coverage question from Business (first section) to the end of Risk (last section).
 *  Returns null when there's nothing to move. */
function coverageOnRisk(sections: L1Question[][]): L1Question[][] | null {
  const last = sections.length - 1;
  if (last < 1) return null;
  const business = sections[0];
  const i = business.findIndex((q) => q.optionType === COVERAGE);
  if (i < 0 || business.length < 2) return null;
  const risk = sections[last];
  // The form keys a section's answers by its place (1-based) and sorts by sequence.
  const moved = { ...business[i], section: last + 1, sequence: Math.max(0, ...risk.map((q) => q.sequence)) + 1 };
  return sections.map((s, k) => (k === 0 ? s.filter((_, j) => j !== i) : k === last ? [...s, moved] : s));
}

/** Applies the custom label/tooltip to a question, if it has one. */
function inDesignWords(q: L1Question, copy: L1QuestionCopy): L1Question {
  const words = q.leadSchemaName ? copy[q.leadSchemaName] : undefined;
  if (!words) return q;
  const questionLabel = words.label ?? q.questionLabel;
  const toolTip = words.tooltip ?? q.toolTip;
  return questionLabel === q.questionLabel && toolTip === q.toolTip ? q : { ...q, questionLabel, toolTip };
}

/** Puts a section's design questions in the design's order, in the places they take up;
 *  the others keep theirs. The form sorts by sequence, so the sequences are swapped too. */
function inDesignOrder(section: L1Question[], copy: L1QuestionCopy): L1Question[] {
  const orderOf = (q: L1Question) => (q.leadSchemaName ? copy[q.leadSchemaName]?.order : undefined);
  const byPlace = [...section].sort((a, b) => a.sequence - b.sequence);
  const slots = byPlace.filter((q) => orderOf(q) !== undefined);
  const wanted = [...slots].sort((a, b) => (orderOf(a) ?? 0) - (orderOf(b) ?? 0));
  if (wanted.every((q, i) => q === slots[i])) return section;
  const seqs = slots.map((q) => q.sequence);
  const placed = new Map(wanted.map((q, i) => [q, { ...q, sequence: seqs[i] }]));
  return section.map((q) => placed.get(q) ?? q);
}

/** Applies custom wording and order and moves coverage to Risk; null when already arranged. */
export function arrangeQuestions(sections: L1Question[][], copy: L1QuestionCopy): L1Question[][] | null {
  let changed = false;
  const arranged = sections.map((s) => {
    const worded = s.map((q) => inDesignWords(q, copy));
    const ordered = inDesignOrder(worded, copy);
    if (ordered.some((q, i) => q !== s[i])) changed = true;
    return ordered;
  });
  const moved = coverageOnRisk(arranged);
  return moved ?? (changed ? arranged : null);
}

/**
 * Shows the product's questions with custom wording and asks the coverage question on Risk
 * instead of Business, carrying over a returning customer's earlier answer. Returns the moved question, if any.
 */
export function useOnboardingQuestions(copy: L1QuestionCopy): L1Question | undefined {
  const {
    sectionWiseQuestion: sections,
    setSectionWiseQuestion,
    currentSection,
    setL1Questions,
    formL1AnswerData: answers,
    setFormL1AnswerData,
  } = useContext(L1QuestionContext) as {
    sectionWiseQuestion: L1Question[][];
    setSectionWiseQuestion: (s: L1Question[][]) => void;
    currentSection: number;
    setL1Questions: (q: L1Question[]) => void;
    formL1AnswerData: L1Answers;
    setFormL1AnswerData: (update: (prev: L1Answers) => L1Answers) => void;
  };

  useEffect(() => {
    const arranged = arrangeQuestions(sections, copy);
    if (!arranged) return;
    setSectionWiseQuestion(arranged);
    const shown = arranged[currentSection - 1];
    if (shown) setL1Questions([...shown].sort((a, b) => a.sequence - b.sequence));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- whenever the questions (re)load
  }, [sections, copy]);

  const coverage = sections.length > 1 ? sections[sections.length - 1].find((q) => q.optionType === COVERAGE) : undefined;
  useEffect(() => {
    if (!coverage) return;
    const at = String(coverage.section);
    const from = Object.keys(answers).find((k) => k !== at && answers[k]?.[coverage.id]);
    if (!from) return;
    setFormL1AnswerData((prev) => {
      const { [coverage.id]: answer, ...rest } = prev[from] ?? {};
      return { ...prev, [from]: rest, [at]: { [coverage.id]: answer, ...prev[at] } };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- setter is stable
  }, [coverage, answers]);

  return coverage;
}

/**
 * The Risk step's suggested sum insured: the D&O prefill's suggestion, as the coverage option with its
 * limit id. Without one (no prefill, or no id for that amount) the question is left to pick.
 * Null when Risk has no coverage question.
 */
export function useSumInsuredPrediction(
  copy: SumInsuredCopy,
  coverage: L1Question | undefined,
  companyKey: string,
  suggestedInr: number | null | undefined,
  limits: NetraAnswerIds["limits"] | undefined,
): SumInsuredPrediction | null {
  const memo = useRef<PredictionMemo>({});
  const basis = `${companyKey}|${suggestedInr ?? ""}`;
  const predict = useCallback(
    async (options: string[], ids: string[]) => {
      const want = suggestedCoverId(limits, suggestedInr);
      const at = want === undefined ? -1 : ids.indexOf(String(want));
      return at >= 0 ? options[at] : undefined;
    },
    [limits, suggestedInr],
  );
  return useMemo(() => (coverage ? { copy, predict, basis, memo } : null), [coverage, copy, predict, basis]);
}
