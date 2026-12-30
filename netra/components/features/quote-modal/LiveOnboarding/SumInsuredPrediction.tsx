"use client";

import { createContext, useContext, useEffect, useRef, useState, type MutableRefObject } from "react";
import type { QuotePersonalize } from "@netra/types/productPage";
import { InteractiveInput } from "@netra/components/ui/InteractiveInput";
import { useLiveResearchDone } from "../QuoteModal/QuoteModal";
import { PersonalizeIntro } from "../QuoteModal/PersonalizeIntro";

/** Copy for the predicted sum insured badge and field. */
export interface SumInsuredCopy extends QuotePersonalize {
  /** Shown under the predicted cover, e.g. "Typical for businesses your size". */
  helpText: string;
  /** Field text while predicting, e.g. "Approximating…". */
  fetchingLabel: string;
  /** Field placeholder when there's no prediction (skipped). */
  placeholder: string;
}

export interface SumInsuredPrediction {
  copy: SumInsuredCopy;
  /** Returns the suggested cover as one of the given option labels; `ids` are the options' ids, in the same order. */
  predict: (options: string[], ids: string[]) => Promise<string | undefined>;
  /** What the prediction is for (company and turnover); a new basis predicts again. */
  basis: string;
  /** Result kept across question remounts (going back to Business and on to Risk). */
  memo: MutableRefObject<PredictionMemo>;
}

export interface PredictionMemo {
  basis?: string;
  label?: string;
  skipped?: boolean;
  /** The previous basis's prediction, replaced when the new one lands. */
  replaces?: string;
}

/** Set by the onboarding when Risk asks the coverage question. */
export const SumInsuredPredictionContext = createContext<SumInsuredPrediction | null>(null);
export const useSumInsuredPrediction = () => useContext(SumInsuredPredictionContext);

/**
 * The Risk step's coverage question with a predicted value: shows "Approximating…" until the
 * research animation finishes, then fills in the prediction. A cover the customer already picked is kept.
 */
export function PredictedSumInsured({
  prediction,
  label,
  tooltip,
  required,
  error,
  options,
  ids,
  selected,
  onPick,
  searchable,
}: {
  prediction: SumInsuredPrediction;
  label?: string;
  tooltip?: string;
  required?: boolean;
  error?: string | false;
  options: string[];
  /** The options' ids, in the same order. */
  ids: string[];
  selected: string;
  onPick: (label: string) => void;
  searchable?: boolean;
}) {
  const { copy, predict, basis, memo } = prediction;
  const researched = useLiveResearchDone();
  // A new company or turnover: predict again, replacing our earlier prediction but not the customer's own pick.
  const [own] = useState(() => {
    if (memo.current.basis !== basis) memo.current = { basis, replaces: memo.current.label };
    return selected !== "" && selected !== memo.current.replaces && !memo.current.label;
  });
  const [predicted, setPredicted] = useState(memo.current.label);
  const [skipped, setSkipped] = useState(!!memo.current.skipped);
  const skip = () => {
    memo.current.skipped = true;
    setSkipped(true);
  };

  const optionsKey = options.join("|");
  useEffect(() => {
    if (own || skipped || predicted) return;
    let current = true;
    predict(options, ids).then(
      (l) => {
        if (!current) return;
        if (!l) return skip();
        memo.current.label = l;
        setPredicted(l);
      },
      () => current && skip(),
    );
    return () => {
      current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per option list
  }, [own, skipped, predicted, optionsKey]);

  // Apply the prediction once, when the research finishes, unless the customer already picked or skipped.
  const intro = !own && !skipped;
  const landed = intro && !!predicted && researched;
  const applied = useRef(false);
  useEffect(() => {
    if (!landed || applied.current || (selected && selected !== memo.current.replaces)) return;
    applied.current = true;
    onPick(predicted!);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once it lands
  }, [landed]);

  const pending = intro && !(landed && selected);
  const shownError = error && !selected ? error : undefined;
  return (
    <>
      {/* Always leads the sum insured, as in the design. Without a prediction, the badge waits for a chosen cover. */}
      <PersonalizeIntro personalize={copy} fetched={!pending} badge={intro || !!selected} onSkip={skip} />
      <div data-field="">
        <InteractiveInput
          label={label}
          mandatory={!!required}
          control="select"
          options={options}
          searchable={searchable}
          value={pending ? "" : selected}
          onChange={onPick}
          placeholder={pending ? copy.fetchingLabel : copy.placeholder}
          status={pending ? "loading" : shownError ? "error" : selected ? "success" : "empty"}
          helpText={shownError ?? (intro && !pending && selected === predicted ? copy.helpText : undefined)}
          helpTone={shownError ? "error" : "success"}
          showHelp
          infoTooltip={tooltip || undefined}
        />
      </div>
    </>
  );
}
