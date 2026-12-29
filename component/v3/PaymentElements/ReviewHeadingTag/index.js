import React from "react";

import InstantIcon from "@/component/v3/Icons/InstantIcon";

import style from "./style.module.css";

export default function ReviewHeadingTag(props) {
  const { customClass, title } = props;
  return (
    <>
      <div className={`${style.reviewHdngTag} ${customClass}`}>
        {/* <p dangerouslySetInnerHTML={{ __html: title }} /> */}
        <p>This Policy will be an <span>INSTANT PURCHASE <i className="blinking"><InstantIcon /></i></span></p>
      </div>
    </>
  );
}
