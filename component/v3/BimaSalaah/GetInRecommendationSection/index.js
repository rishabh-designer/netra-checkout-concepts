import React, { useEffect, useState } from "react";

import ProgressBar from "@/component/v3/BimaSalaah/ProgressBar";
import ShieldIcon from "@/component/v4/ShieldIcon";
import ErrorIcon from "@/component/v3/Icons/ErrorIcon";

import style from "./style.module.css";

const LOADER_STEPS = [
  {
    term: "Indemnity",
    definition:
      "The maximum amount an insurance company will pay in the event of a claim.",
  },
  {
    term: "Subrogation",
    definition:
      "Your insurer's right to recover a paid claim directly from the third party that caused your loss.",
  },
  {
    term: "Retroactive Date",
    definition:
      "The earliest date from which a claims-made policy covers incidents, even if the claim is filed later.",
  },
  {
    term: "Reinstatement Value",
    definition:
      "The cost of rebuilding an asset to its original standard at current prices, not its depreciated value.",
  },
];

const STEP_INTERVAL_MS = 7000;

export default function GetInRecommendationSection(props) {
  const { error } = props;
  const [currentStep, setCurrentStep] = useState(1);

  useEffect(() => {
    if (error === true) return undefined;
    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev >= LOADER_STEPS.length ? prev : prev + 1));
    }, STEP_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [error]);

  const activeStep =
    LOADER_STEPS[Math.min(currentStep, LOADER_STEPS.length) - 1] ||
    LOADER_STEPS[0];

  return (
    <>
      <section className={style.getRcmndtnBlock}>
        <div className={`${style.getRcmndtnCol} ${error === true ? style.getRcmndtnErrCol : ''}`}>
          <div className={style.getRcmndtnHdr}>
            <ShieldIcon />
          </div>
          <div className={style.getRcmndtnBdy}>
            {error === true ? (
              <>
                <h3><i><ErrorIcon /></i>Something seems off</h3>
              </>
            ) : (
              <>
                <h3>{activeStep.term}</h3>
                <span>NOUN</span>
                <p>{activeStep.definition}</p>
              </>
            )}
          </div>
          <div className={style.getRcmndtnFtr}>
            <ProgressBar
              error={error}
              currentBar={currentStep}
            />
            {error === true ? (
              <p>Bima Salaah could not process your request. Please try filling the form again, or try again after some time.</p>
            ) : (
              <p>Bima Salaah is running some tasks. Please do not close or go back, the results are on their way!</p>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
