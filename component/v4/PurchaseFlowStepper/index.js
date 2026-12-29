import React from "react";
import style from "./style.module.css";

export const SHORT_LABELS = {
  "Primary Policy Details": "Primary Details",
  "Project Details": "Project Details",
  "Company Details": "Company Details",
  "KYC Details": "KYC Details",
  "Review Details": "Review",
};

export default function PurchaseFlowStepper({ steps = [], activeStep, customClass = "" }) {
  const activeIndex = steps.findIndex((s) => s.key === activeStep);

  return (
    <div className={`${style.stepper} ${customClass}`}>
      <div className={style.stepperInner}>
        {steps.map((step, index) => {
          const isActive = step.key === activeStep;
          const isCompleted = index < activeIndex;
          const pillClass = isActive
            ? style.pillActive
            : isCompleted
            ? style.pillCompleted
            : style.pillInactive;

          return (
            <React.Fragment key={step.key}>
              <div className={`${style.pill} ${pillClass}`}>
                <i className={style.pillIcon}>
                  <span className={style.pillDot} />
                </i>
                <span className={style.pillLabel}>
                  {SHORT_LABELS[step.key] || step.page_title}
                </span>
              </div>
              {index < steps.length - 1 && (
                <span className={style.connector} />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
