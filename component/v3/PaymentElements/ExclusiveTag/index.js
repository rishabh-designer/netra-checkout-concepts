import React from "react";

import ShieldIcon from "@/component/v3/Icons/ShieldIcon";

import style from "./style.module.css";

export default function ExclusiveTag(props) {
  const { title } = props;

  return (
    <>
      <div className={style.exclusiveTag}>
        <span>
          {title}{" "}
          <i>
            <ShieldIcon />
          </i>
        </span>
      </div>
    </>
  );
}
