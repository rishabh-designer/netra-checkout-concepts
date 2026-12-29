import React from "react";
import style from "./style.module.css";

export default function FormProgress({ time, stepsCount, activeStep }) {
  const steps = Array.from({ length: stepsCount }, (_, index) => {
    const stepClass = index < activeStep - 1 ? style.filled : index === activeStep - 1 ? style.active : "";

    return <span key={index} className={stepClass}></span>;
  });

  return (
    <div className={style.frmPrgrsCol}>
      <p>Sections Answered: <span>{activeStep} <i>/</i> {stepsCount}</span></p>
      <div className={style.frmPrgrsDiv}>
        {steps}
      </div>
    </div>
  );
}
