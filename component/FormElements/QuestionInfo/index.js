import React from "react";

import style from "./style.module.css";

export default function QuestionInfo(props) {
  return (
    <>
      <div
        className={`font14-m text-secondaryLight ${style.qustnInfo}`}
        dangerouslySetInnerHTML={{ __html: props.text }}
      ></div>
    </>
  );
}
