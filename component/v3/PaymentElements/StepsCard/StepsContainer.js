import React from "react";
import style from "./style.module.css";

export default function StepsContainer(props) {
  const { customClass, title, type, description, children, isReview } = props;
  return isReview ? (
    children
  ) : (
    <div className={`${style.stepsContainer} ${customClass}`}>
      <div className={style.stepsContainHdr}>
        <h3 className={style.stepsContainTitle}>{title}</h3>
        {type && (
          <p className="font16-m text-gray-light m-0">
            {type}:{" "}
            <span className="font16-b text-secondary">{description}</span>
          </p>
        )}
      </div>
      <div className={style.stepsContainBody}>{children}</div>
    </div>
  );
}
