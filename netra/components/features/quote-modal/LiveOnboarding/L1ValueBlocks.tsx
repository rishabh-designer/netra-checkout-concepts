"use client";

import { useContext, useEffect, useState } from "react";
import StateContext from "@/StateContext";
import { getLimitOfLiabilityByProductId } from "@/services/questionService";
import { QuestionData } from "@/component/L1QuestionForm/ProjectValue";
import { QUESTION_DATA } from "@/component/L1QuestionForm/SectionContent";
import { netraImage } from "@netra/lib/images";
import { ADDON_COPY, PROJECT_VALUE_COPY } from "@netra/lib/live/copy";
import { coverOn, isIncomplete, projectTotal, withCover, withTerrorism, withValue, type ProjectCover, type ProjectValues } from "@netra/lib/live/project-value";
import { AddOnCard } from "./AddOnCard";
import { L1Select, L1Text, useHoldContinue } from "./L1Controls";

/* The classic form's composite answers (one question, several values in `name`), drawn with the onboarding's
   own fields. Each takes the same props as the classic block and stores the same keys. */

interface BlockProps {
  question: { id: number | string };
  questionAnswer?: { name?: ProjectValues | null; value?: unknown };
  handleChangeAnswer: (question: null, id: number | string, answer: { value: null; name: ProjectValues }) => void;
}

const text = (v: ProjectValues[string]) => (v == null ? "" : String(v));

/** CAR, EAR and CPM's project value, with their extra covers (classic ProjectValue). */
export function L1ProjectValue({ question, questionAnswer, handleChangeAnswer }: BlockProps) {
  const { currentProduct } = useContext(StateContext) as { currentProduct?: { id?: number; shortName?: string } };
  const shortName = currentProduct?.shortName ?? "";
  const copy = (QuestionData as Record<string, { title: string; description: string }>)[shortName] ?? { title: "", description: "" };
  const answer: ProjectValues = questionAnswer?.name ?? {};
  const [limits, setLimits] = useState<{ value: number; name: string }[]>([]);
  // The switches the customer has touched; the others go by the answer.
  const [flipped, setFlipped] = useState<Partial<Record<ProjectCover, boolean>>>({});
  const isOn = (cover: ProjectCover) => flipped[cover] ?? coverOn(answer, cover);

  useEffect(() => {
    if (!currentProduct?.id) return;
    let live = true;
    getLimitOfLiabilityByProductId({ productId: currentProduct.id }).then((data: { id: number; value: string }[]) => {
      if (live) setLimits((data || []).map((item) => ({ value: item.id, name: item.value })));
    });
    return () => {
      live = false;
    };
  }, [currentProduct?.id]);

  const save = (name: ProjectValues) => handleChangeAnswer(null, question.id, { value: null, name });
  // An answer from before Terrorism was asked: it's shown on, so it needs its amount.
  const unset = answer.terrorismValue === undefined && projectTotal(answer) > 0;
  useEffect(() => {
    if (unset) save(withTerrorism(answer));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once it has a figure
  }, [unset]);

  const thirdParty = isOn("thirdPartyLimitLiability");
  const isCpm = shortName === "CPM";
  useHoldContinue(
    isIncomplete(answer, {
      terrorismValue: isOn("terrorismValue"),
      thirdPartyLimitLiability: thirdParty,
      surroundingPropertyValue: thirdParty && isOn("surroundingPropertyValue"),
      plantAndMachineryValue: !isCpm && isOn("plantAndMachineryValue"),
    }),
  );

  const flip = (cover: ProjectCover) => (on: boolean) => {
    setFlipped((f) => ({ ...f, [cover]: on, ...(cover === "thirdPartyLimitLiability" && !on ? { surroundingPropertyValue: false } : {}) }));
    save(withCover(answer, cover, on));
  };
  const amount = (key: string, label: string, tooltip?: string) => (
    <L1Text
      label={label}
      tooltip={tooltip}
      type="number"
      prefix="₹"
      placeholder={ADDON_COPY.placeholder}
      value={text(answer[key])}
      onChange={(e) => {
        // A cover's amount emptied while typing: it stays open.
        if (key !== "constructionProjectValue") setFlipped((f) => ({ ...f, [key]: true }));
        save(withValue(answer, key, e.target.value));
      }}
      required
      showNumberInWords
    />
  );
  return (
    <>
      {amount("constructionProjectValue", copy.title, copy.description)}
      {/* On from the start at the classic figure (project plus plant value); the customer may change it. */}
      <AddOnCard
        title={PROJECT_VALUE_COPY.terrorism.title}
        body={PROJECT_VALUE_COPY.terrorism.body}
        image={netraImage("media/engineering/product-icon.svg")}
        on={isOn("terrorismValue")}
        onToggle={flip("terrorismValue")}
      >
        {amount("terrorismValue", ADDON_COPY.amountLabel)}
      </AddOnCard>
      <AddOnCard
        title={PROJECT_VALUE_COPY.thirdParty.title}
        body={PROJECT_VALUE_COPY.thirdParty.body}
        image={netraImage("media/engineering/product-icon.svg")}
        on={thirdParty}
        onToggle={flip("thirdPartyLimitLiability")}
      >
        <L1Select
          label={PROJECT_VALUE_COPY.thirdParty.limitLabel}
          name="thirdPartyLimitLiability"
          options={limits}
          value={answer.thirdPartyLimitLiability}
          onChange={(value) => save(withValue(answer, "thirdPartyLimitLiability", (value as number | string | null) ?? ""))}
          required
        />
      </AddOnCard>
      {/* The surrounding property goes with third party liability, as on the classic block. */}
      {thirdParty && (
        <AddOnCard
          title={PROJECT_VALUE_COPY.surrounding.title}
          body={PROJECT_VALUE_COPY.surrounding.body}
          image={netraImage("media/engineering/surrounding.svg")}
          on={isOn("surroundingPropertyValue")}
          onToggle={flip("surroundingPropertyValue")}
        >
          {amount("surroundingPropertyValue", ADDON_COPY.amountLabel)}
        </AddOnCard>
      )}
      {!isCpm && (
        <AddOnCard
          title={PROJECT_VALUE_COPY.plant.title}
          body={PROJECT_VALUE_COPY.plant.body}
          image={netraImage("media/engineering/plant.svg")}
          on={isOn("plantAndMachineryValue")}
          onToggle={flip("plantAndMachineryValue")}
        >
          {amount("plantAndMachineryValue", ADDON_COPY.amountLabel)}
        </AddOnCard>
      )}
    </>
  );
}

interface SectionProps extends BlockProps {
  /** QUESTION_DATA's key: MBP (machinery value), FLOP (content), STOP (turnover). */
  type: string;
}

/** A block of rupee amounts (classic SectionContent: Machinery Breakdown's plant and machinery value). */
export function L1SectionValues({ question, questionAnswer, handleChangeAnswer, type }: SectionProps) {
  const data = (QUESTION_DATA as Record<string, { title: string; description: string; questionList: { label: string; key: string }[] }>)[type];
  const answer: ProjectValues = questionAnswer?.name ?? {};
  useHoldContinue(!!data && data.questionList.some((item) => !Number(answer[item.key])));
  if (!data) return null;
  // One amount takes the block's name and line; several keep their own labels.
  const single = data.questionList.length === 1;
  return (
    <>
      {data.questionList.map((item) => (
        <L1Text
          key={item.key}
          label={single ? data.title : item.label}
          tooltip={single ? data.description : undefined}
          type="number"
          prefix="₹"
          placeholder={ADDON_COPY.placeholder}
          value={text(answer[item.key])}
          onChange={(e) => handleChangeAnswer(null, question.id, { value: null, name: { ...answer, [item.key]: e.target.value } })}
          required
          showNumberInWords
        />
      ))}
    </>
  );
}
