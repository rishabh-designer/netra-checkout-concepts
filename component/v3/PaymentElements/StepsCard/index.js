import React from "react";

import style from "./style.module.css";

export default function StepsCard({
  steps = [],
  activeStep,
  customClass = "",
}) {
  const getStatus = (step) => {
    const stepKey = Number(step.key);
    const active = Number(activeStep);

    if (stepKey < active) return { class: "completed" };
    if (stepKey === active) return { class: "progress" };
    return { class: "incomplete" };
  };
  return (
    <div className={`${style.stepsRow} ${customClass}`}>
      <div className={style.stepsRowInner}>
        {steps.map((step, index) => {
          const statusClass =
            index < steps.findIndex(s => s.key === activeStep)
              ? "completed"
              : step.key === activeStep
                ? "progress"
                : "incomplete";
          return (
            <div
              key={index}
              className={`${style.stepsCol} ${style[statusClass]}`}
            >
              <span>
                <i>
                  <span></span>
                </i>
                <em>{step.key}</em>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
