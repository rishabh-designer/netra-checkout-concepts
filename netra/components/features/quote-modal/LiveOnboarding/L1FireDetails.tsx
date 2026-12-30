"use client";

import { Fragment, forwardRef, useContext, useEffect, useImperativeHandle, useState } from "react";
import StateContext from "@/StateContext";
import { getClientFromDetails, updateClientFromDetails } from "@/services/questionService";
import { FIRE_FORM_SECTIONS } from "@/component/L1QuestionForm/FireForm";
import { BUILDING_TYPES, QUESTION_DATA as BUILDING_DATA } from "@/component/L1QuestionForm/BuildingTypeValue";
import { QUESTION_DATA as STOCK_DATA } from "@/component/L1QuestionForm/FLOPStock";
import { QUESTION_DATA } from "@/component/L1QuestionForm/SectionContent";
import { SegmentedField } from "@netra/components/ui/SegmentedField";
import { ADDON_COPY, FIRE_DETAILS_COPY } from "@netra/lib/live/copy";
import { displayText } from "@netra/lib/live/question-copy";
import { L1Select, L1Text, useHoldContinue } from "./L1Controls";

/* FLOP and MLOP's Fill Form (classic FireForm), asked inside the Policy step when there's no existing policy:
   the same questions, saved section by section with the same call. */

type Values = Record<string, string | number | null | undefined>;
interface Answer {
  name?: string | Values | null;
  value?: string | number | null;
}
type Answers = Record<number, Record<string, Answer>>;
interface FormQuestion {
  id: number;
  section: number;
  questionLabel: string;
  questionType: string;
  options: { id: number; value: string }[];
}
interface ValueList {
  title: string;
  description: string;
  questionList: { label: string; key: string }[];
}

export interface FireDetailsHandle {
  /** Shows what's missing; true when everything needed is filled in. */
  validate: () => boolean;
  save: () => Promise<void>;
}

const REQUIRED = "This field is required!";
const sectionsFor = (shortName: string) =>
  ((FIRE_FORM_SECTIONS as Record<string, FormQuestion[][]>)[shortName] ?? []) as FormQuestion[][];
/** In the design's order: custom duty before air freight. */
const inOrder = (questions: FormQuestion[]) => {
  const duty = questions.findIndex((q) => /custom duty/i.test(q.questionLabel));
  const freight = questions.findIndex((q) => /air freight/i.test(q.questionLabel));
  if (freight < 0 || duty < freight) return questions;
  return questions.map((q, i) => (i === freight ? questions[duty] : i === duty ? questions[freight] : q));
};
const text = (v: unknown) => (v == null ? "" : String(v));
const valuesOf = (a?: Answer): Values => (a?.name && typeof a.name === "object" ? a.name : {});

export const L1FireDetails = forwardRef<FireDetailsHandle>(function L1FireDetails(_, ref) {
  const { currentClient, currentClientId, currentProduct } = useContext(StateContext) as {
    currentClient?: { companyName?: string };
    currentClientId?: string | number;
    currentProduct?: { id?: number; shortName?: string };
  };
  const sections = sectionsFor(currentProduct?.shortName ?? "");
  const [answers, setAnswers] = useState<Answers>({});
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (!currentProduct?.id || !currentClient) return;
    let live = true;
    getClientFromDetails({ productId: currentProduct.id, userId: currentClientId, companyName: currentClient.companyName }).then(
      (data: { section: number; answers?: string }[]) => {
        if (!live || !Array.isArray(data)) return;
        const saved: Answers = {};
        data.forEach((item) => {
          saved[item.section] = {};
          (JSON.parse(item.answers || "[]") as { questionId: string; answerText: Answer["name"]; answerId: Answer["value"] }[]).forEach(
            (a) => {
              saved[item.section][a.questionId] = { name: a.answerText, value: a.answerId };
            },
          );
        });
        setAnswers(saved);
      },
    );
    return () => {
      live = false;
    };
  }, [currentProduct?.id, currentClient, currentClientId]);

  const get = (q: FormQuestion) => answers[q.section]?.[q.id];
  const put = (q: FormQuestion, answer: Answer) =>
    setAnswers((all) => ({ ...all, [q.section]: { ...all[q.section], [q.id]: answer } }));
  const putValue = (q: FormQuestion, key: string, value: string | number) =>
    put(q, { value: null, name: { ...valuesOf(get(q)), [key]: value } });

  const problems = (q: FormQuestion): Record<string, string> => {
    const a = get(q);
    const v = valuesOf(a);
    switch (q.questionType) {
      case "text": {
        const pin = text(a?.name);
        return pin ? (/^\d{6}$/.test(pin) ? {} : { pin: FIRE_DETAILS_COPY.pincodeError }) : { pin: REQUIRED };
      }
      case "fire-building":
        return { ...(v.buildingType ? {} : { buildingType: REQUIRED }), ...(text(v.buildingValue) ? {} : { buildingValue: REQUIRED }) };
      case "machinery-value":
        return (QUESTION_DATA as Record<string, ValueList>).MBP.questionList.reduce<Record<string, string>>(
          (acc, item) => (text(v[item.key]) ? acc : { ...acc, [item.key]: REQUIRED }),
          {},
        );
      case "boolean":
        return a?.name ? {} : { choice: REQUIRED };
      default:
        return {};
    }
  };
  const all = sections.flat();
  // Anything still to be filled in holds Continue; a pincode of the wrong length is said when it's pressed.
  useHoldContinue(all.some((q) => Object.values(problems(q)).includes(REQUIRED)));
  const errorOf = (q: FormQuestion, key: string) => (checked ? problems(q)[key] : undefined);

  useImperativeHandle(ref, () => ({
    validate: () => {
      setChecked(true);
      return all.every((q) => Object.keys(problems(q)).length === 0);
    },
    save: async () => {
      for (let i = 1; i <= sections.length; i++) {
        const given = answers[i];
        const body: Record<string, unknown> = {
          product: currentProduct?.id,
          userId: currentClientId,
          companyName: currentClient?.companyName,
          section: i,
          answers: JSON.stringify(
            given &&
              Object.keys(given).map((id) => ({ questionId: id, answerText: given[id].name, answerId: given[id].value })),
          ),
        };
        if (i === sections.length) body.completed = true;
        await updateClientFromDetails(body);
      }
    },
  }));

  const amount = (q: FormQuestion, key: string, label: string, required: boolean, tooltip?: string) => (
    <L1Text
      key={key}
      label={label}
      tooltip={tooltip}
      type="number"
      prefix="₹"
      placeholder={ADDON_COPY.placeholder}
      value={text(valuesOf(get(q))[key])}
      onChange={(e) => putValue(q, key, e.target.value)}
      required={required}
      errors={errorOf(q, key)}
      showNumberInWords
    />
  );
  const list = (q: FormQuestion, data: ValueList | undefined, required: boolean) => {
    if (!data) return null;
    const single = data.questionList.length === 1;
    return data.questionList.map((item) =>
      amount(q, item.key, single ? data.title : item.label, required, single ? data.description : undefined),
    );
  };

  const render = (q: FormQuestion) => {
    switch (q.questionType) {
      case "text":
        return (
          <L1Text
            key={q.id}
            label={q.questionLabel}
            type="number"
            placeholder={FIRE_DETAILS_COPY.pincodePlaceholder}
            maxLength={6}
            value={text(get(q)?.name)}
            onChange={(e) => put(q, { name: e.target.value, value: null })}
            required
            errors={errorOf(q, "pin")}
          />
        );
      case "fire-building": {
        const building = BUILDING_DATA.FLOP;
        return (
          <Fragment key={q.id}>
            <L1Select
              label={FIRE_DETAILS_COPY.buildingType}
              tooltip={building.description}
              options={BUILDING_TYPES}
              value={valuesOf(get(q)).buildingType}
              onChange={(value) => putValue(q, "buildingType", (value as number) ?? "")}
              required
              error={errorOf(q, "buildingType")}
            />
            {amount(q, "buildingValue", FIRE_DETAILS_COPY.buildingValue, true)}
          </Fragment>
        );
      }
      case "fire-content":
        return list(q, (QUESTION_DATA as Record<string, ValueList>).FLOP, false);
      case "fire-stock":
        return list(q, (STOCK_DATA as Record<string, ValueList>).FLOP, false);
      case "machinery-value":
        return list(q, (QUESTION_DATA as Record<string, ValueList>).MBP, true);
      case "boolean": {
        const picked = text(get(q)?.name);
        const error = errorOf(q, "choice");
        return (
          <div key={q.id} data-field="">
            <SegmentedField
              label={displayText(q.questionLabel)}
              mandatory
              options={q.options.map((o) => o.value)}
              value={picked}
              onChange={(label) => {
                const option = q.options.find((o) => o.value === label);
                if (option) put(q, { value: option.id, name: option.value });
              }}
              status={picked ? "success" : "empty"}
              helpText={error}
              helpTone={error ? "error" : "neutral"}
              showHelp
            />
          </div>
        );
      }
      default:
        return null;
    }
  };

  return <>{inOrder(all).map(render)}</>;
});
