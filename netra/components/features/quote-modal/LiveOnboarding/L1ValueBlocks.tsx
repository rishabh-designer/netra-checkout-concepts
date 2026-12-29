"use client";

import { useContext, useEffect, useState } from "react";
import StateContext from "@/StateContext";
import { getLimitOfLiabilityByProductId } from "@/services/questionService";
import { PROJECT_VALUE_COVERS, QuestionData } from "@/component/L1QuestionForm/ProjectValue";
import { QUESTION_DATA } from "@/component/L1QuestionForm/SectionContent";
import { SegmentedField } from "@netra/components/ui/SegmentedField";
import { netraImage } from "@netra/lib/images";
import { ADDON_COPY, PROJECT_COVER_COPY } from "@netra/lib/live/copy";
import { AddOnCard } from "./AddOnCard";
import { L1Select, L1Text } from "./L1Controls";

/* The classic form's composite answers (one question, several values in `name`), drawn with the onboarding's
   own fields. Each takes the same props as the classic block and stores the same keys. */

type Values = Record<string, string | number | null | undefined>;

interface BlockProps {
  question: { id: number | string };
  questionAnswer?: { name?: Values | null; value?: unknown };
  handleChangeAnswer: (question: null, id: number | string, answer: { value: null; name: Values }) => void;
}

const YES_NO = ["Yes", "No"] as const;
const text = (v: Values[string]) => (v == null ? "" : String(v));
const amountOf = (v: Values[string]) => parseInt(text(v) || "0", 10) || 0;

/** CAR, EAR and CPM's project value, with their extra covers (classic ProjectValue). */
export function L1ProjectValue({ question, questionAnswer, handleChangeAnswer }: BlockProps) {
  const { currentProduct } = useContext(StateContext) as { currentProduct?: { id?: number; shortName?: string } };
  const shortName = currentProduct?.shortName ?? "";
  const copy = (QuestionData as Record<string, { title: string; description: string }>)[shortName] ?? { title: "", description: "" };
  const answer: Values = questionAnswer?.name ?? {};
  const [limits, setLimits] = useState<{ value: number; name: string }[]>([]);
  const [thirdParty, setThirdParty] = useState(!!answer.thirdPartyLimitLiability);
  const [surrounding, setSurrounding] = useState(!!answer.surroundingPropertyValue);
  const [plant, setPlant] = useState(!!answer.plantAndMachineryValue);
  // On by default, as the classic block; a saved "" means it was switched off.
  const [terrorism, setTerrorism] = useState(answer.terrorismValue !== "");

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

  const set = (key: string, value: string | number) =>
    handleChangeAnswer(null, question.id, {
      value: null,
      // As the classic block: clearing the limit clears the surrounding property's value too.
      name: key === "thirdPartyLimitLiability" && value === "" ? { ...answer, [key]: value, surroundingPropertyValue: "" } : { ...answer, [key]: value },
    });
  const amount = (key: string, label: string, tooltip?: string) => (
    <L1Text
      label={label}
      tooltip={tooltip}
      type="number"
      prefix="₹"
      placeholder={ADDON_COPY.placeholder}
      value={text(answer[key])}
      onChange={(e) => set(key, e.target.value)}
      required
      showNumberInWords
    />
  );
  const terrorismValue = amountOf(answer.constructionProjectValue) + amountOf(answer.plantAndMachineryValue);
  const yesNo = (label: string, tooltip: string, on: boolean, flip: (on: boolean) => void) => (
    <div data-field="">
      <SegmentedField
        label={label}
        mandatory
        infoTooltip={tooltip}
        options={[...YES_NO]}
        value={on ? YES_NO[0] : YES_NO[1]}
        onChange={(v) => flip(v === YES_NO[0])}
        status="success"
        showHelp
      />
    </div>
  );

  return (
    <>
      {amount("constructionProjectValue", copy.title, copy.description)}
      {yesNo(PROJECT_COVER_COPY.terrorism, PROJECT_VALUE_COVERS.terrorism.body, terrorism, (on) => {
        setTerrorism(on);
        set("terrorismValue", on ? terrorismValue : "");
      })}
      {yesNo(PROJECT_COVER_COPY.thirdParty, PROJECT_VALUE_COVERS.thirdParty.body, thirdParty, (on) => {
        setThirdParty(on);
        if (!on) {
          setSurrounding(false);
          set("thirdPartyLimitLiability", "");
        }
      })}
      {thirdParty && (
        <L1Select
          label="Limit of Liability"
          name="thirdPartyLimitLiability"
          options={limits}
          value={answer.thirdPartyLimitLiability}
          onChange={(value) => set("thirdPartyLimitLiability", (value as number | string | null) ?? "")}
          required
        />
      )}
      {/* The surrounding property goes with third party liability, as on the classic block. */}
      {thirdParty && (
        <AddOnCard
          title={PROJECT_VALUE_COVERS.surrounding.title}
          body={PROJECT_VALUE_COVERS.surrounding.body}
          image={netraImage("media/engineering/surrounding.svg")}
          on={surrounding}
          onToggle={(on) => {
            setSurrounding(on);
            if (!on) set("surroundingPropertyValue", "");
          }}
        >
          {amount("surroundingPropertyValue", ADDON_COPY.amountLabel)}
        </AddOnCard>
      )}
      {shortName !== "CPM" && (
        <AddOnCard
          title={PROJECT_VALUE_COVERS.plant.title}
          body={PROJECT_VALUE_COVERS.plant.body}
          image={netraImage("media/engineering/plant.svg")}
          on={plant}
          onToggle={(on) => {
            setPlant(on);
            if (!on) set("plantAndMachineryValue", "");
          }}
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
  const answer: Values = questionAnswer?.name ?? {};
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
