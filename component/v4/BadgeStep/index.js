import React from "react";

import style from "./style.module.css";

export default function BadgeStep({ currentStep, totalSteps }) {
  return (
    <>
      <div className={style.badgeStep}>
        <span className="font14-b text-secondary">Step</span>
        <i></i>
        <span className="font14-b text-secondary">{currentStep}/{totalSteps}</span>
      </div>
    </>
  );
}
