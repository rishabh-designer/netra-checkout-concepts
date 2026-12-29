import React from "react";

import AddPOCShiled from "../AddPOCShiled";

import style from "./style.module.css";

export default function AddPOCEmpty() {
  return (
    <>
      <div className={style.addPOCEmptyCard}>
        <AddPOCShiled />
      </div>
    </>
  );
}
