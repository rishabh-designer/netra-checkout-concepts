"use client";

import { useState } from "react";
import { InteractiveInput } from "@netra/components/ui/InteractiveInput";
import { SegmentedField } from "@netra/components/ui/SegmentedField";
import { riskError, type RiskAnswers, type RiskQuestion } from "@netra/lib/live/risk-questions";

const YES_NO = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
];

interface RiskStepProps {
  questions: RiskQuestion[];
  answers: RiskAnswers;
  onAnswer: (key: string, value: string) => void;
  onSubmit: () => void;
}

/** The underwriting engine's questions (lib/live/risk-questions.ts), in the onboarding's own fields. */
export function RiskStep({ questions, answers, onAnswer, onSubmit }: RiskStepProps) {
  return (
    <>
      {questions.map((q) => (
        <RiskField key={q.key} question={q} answer={answers[q.key] ?? ""} onAnswer={(value) => onAnswer(q.key, value)} onSubmit={onSubmit} />
      ))}
    </>
  );
}

interface RiskFieldProps {
  question: RiskQuestion;
  answer: string;
  onAnswer: (value: string) => void;
  onSubmit: () => void;
}

function RiskField({ question, answer, onAnswer, onSubmit }: RiskFieldProps) {
  // A number shows its error once the customer has left the field.
  const [left, setLeft] = useState(answer !== "");
  if (question.type === "number") {
    const error = riskError(question, answer);
    const shown = left && error ? error : undefined;
    return (
      <div data-field={question.key}>
        <InteractiveInput
          label={question.label}
          mandatory
          name={question.key}
          value={answer}
          onChange={(v) => onAnswer(v.replace(/\D/g, ""))}
          clearable
          placeholder={question.placeholder}
          inputMode="numeric"
          maxLength={String(question.max).length}
          status={shown ? "error" : answer && error === undefined ? "success" : "empty"}
          helpText={shown}
          helpTone="error"
          showHelp
          infoTooltip={question.tooltip}
          onFocus={() => setLeft(false)}
          onBlur={() => setLeft(true)}
          onSubmit={onSubmit}
        />
      </div>
    );
  }
  const options = question.type === "yesNo" ? YES_NO : question.options;
  const field = {
    label: question.label,
    mandatory: true,
    options: options.map((o) => o.label),
    value: options.find((o) => o.value === answer)?.label ?? "",
    onChange: (label: string) => onAnswer(options.find((o) => o.label === label)?.value ?? ""),
    status: answer ? ("success" as const) : ("empty" as const),
    showHelp: true,
    infoTooltip: question.tooltip,
  };
  return (
    <div data-field={question.key}>
      {question.type === "yesNo" ? <SegmentedField {...field} /> : <InteractiveInput {...field} control="select" placeholder={question.placeholder} />}
    </div>
  );
}
