"use client";

import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import L1QuestionContext from "@/ContextAPI/L1Question";
import { getL1QuestionsByProductId } from "@/services/questionService";
import { filterEnableData } from "@/utils";
import { suggestedCoverId } from "@netra/lib/dno/l1-prefill";
import type { NetraAnswerIds } from "@netra/lib/dno/types";
import { useIsomorphicLayoutEffect } from "@netra/lib/hooks/useIsomorphicLayoutEffect";
import type { ProductStep } from "@netra/lib/live/product-steps";
import { answersInPlace, needsAnswers, placesOf, planQuestions, sameQuestions, sameSections, type L1QuestionCopy, type PlanAnswers, type PlanQuestion } from "@netra/lib/live/question-plan";
import type { PredictionMemo, SumInsuredCopy, SumInsuredPrediction } from "./SumInsuredPrediction";

export type { L1QuestionCopy };

const COVERAGE = "limitOfLiability";

interface QuestionsContext {
  L1QuestionList: PlanQuestion[];
  sectionWiseQuestion: PlanQuestion[][];
  setSectionWiseQuestion: (s: PlanQuestion[][]) => void;
  currentSection: number;
  L1Questions: PlanQuestion[];
  setL1Questions: (q: PlanQuestion[]) => void;
  formL1AnswerData: PlanAnswers;
  setFormL1AnswerData: (update: (prev: PlanAnswers) => PlanAnswers) => void;
}

export interface OnboardingQuestions {
  /** The steps that ask something. */
  labels: string[];
  /** The step on screen (0-based). */
  step: number;
  /** The last screen: the email, and the button that ends the form. */
  last: boolean;
  /** The coverage question, when it's on the last screen. */
  coverage: PlanQuestion | undefined;
  /** A required question on this screen is still to be answered. */
  missing: boolean;
  /** Shows the section's next / previous screen; false when the form itself has to move (and save). */
  next: () => boolean;
  back: () => boolean;
}

/**
 * Asks the product's questions step by step as the design does (lib/live/question-plan.ts). The form still
 * validates and saves its sections; a section asked over several screens is saved from the last of them.
 */
export function useOnboardingQuestions(steps: ProductStep[], copy: L1QuestionCopy): OnboardingQuestions {
  const {
    L1QuestionList: list,
    sectionWiseQuestion: sections,
    setSectionWiseQuestion,
    currentSection: place,
    L1Questions: shown,
    setL1Questions,
    formL1AnswerData: answers,
    setFormL1AnswerData,
  } = useContext(L1QuestionContext) as QuestionsContext;

  const plan = useMemo(() => planQuestions(sections, steps, copy), [sections, steps, copy]);
  const places = useMemo(() => placesOf(plan.sections), [plan]);
  useIsomorphicLayoutEffect(() => {
    if (!sameSections(sections, plan.sections)) setSectionWiseQuestion(plan.sections);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- whenever the questions (re)load
  }, [plan]);
  // A returning customer's answers load under the site's own section numbers.
  useIsomorphicLayoutEffect(() => {
    if (answersInPlace(answers, places) !== answers) setFormL1AnswerData((prev) => answersInPlace(prev, places));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- setter is stable
  }, [answers, places]);

  // Which of the section's screens is up: its first, or its last when stepping back into it.
  const [at, setAt] = useState({ list, place, part: 0 });
  const here = plan.screens.filter((s) => s.place === place);
  const end = Math.max(0, here.length - 1);
  const part = at.list !== list ? 0 : at.place === place ? Math.min(at.part, end) : at.place > place ? end : 0;
  useIsomorphicLayoutEffect(() => {
    if (at.list !== list || at.place !== place || at.part !== part) setAt({ list, place, part });
  });

  const screen = here[part];
  const questions = screen?.questions;
  useIsomorphicLayoutEffect(() => {
    if (questions && !sameQuestions(shown, questions)) setL1Questions(questions);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- setter is stable
  }, [questions, shown]);

  const last = !!screen && screen === plan.screens[plan.screens.length - 1];
  const go = (to: number) => {
    if (!here[to]) return false;
    setAt({ list, place, part: to });
    return true;
  };
  return {
    labels: plan.labels,
    step: screen?.step ?? 0,
    last,
    coverage: last ? questions?.find((q) => q.optionType === COVERAGE) : undefined,
    missing: !!questions && needsAnswers(questions, answers[place]),
    next: () => go(part + 1),
    back: () => go(part - 1),
  };
}

/**
 * Whether the product asks any questions; undefined until its list is in (the page has asked for it already,
 * and the answer is kept). A list that can't load counts as none, as the company save takes it.
 */
export function useHasQuestions(productId: number | undefined): boolean | undefined {
  const [known, setKnown] = useState<{ productId: number; asks: boolean }>();
  useEffect(() => {
    if (!productId) return;
    let live = true;
    getL1QuestionsByProductId(productId)
      .then((list: unknown) => !!filterEnableData(list)?.length)
      .catch(() => false)
      .then((asks: boolean) => live && setKnown({ productId, asks }));
    return () => {
      live = false;
    };
  }, [productId]);
  if (!productId) return true;
  return known?.productId === productId ? known.asks : undefined;
}

/**
 * The Risk step's suggested sum insured: the D&O prefill's suggestion, as the coverage option with its
 * limit id. Without one (no prefill, or no id for that amount) the question is left to pick.
 * Null when Risk has no coverage question.
 */
export function useSumInsuredPrediction(
  copy: SumInsuredCopy,
  coverage: PlanQuestion | undefined,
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
