import React from "react";

import ButtonItem from "@/component/v3/Button";
import AddPOCErrorInfo from "../AddPOCErrorInfo";

import style from "./style.module.css";

export default function AddPOCDetailCol(props) {
  const { error, onClick } = props;
  return (
    <>
      <div className={style.addPOCDtlCol}>
        <div className={style.addPOCDtlInfo}>
          {error == true && (
            <AddPOCErrorInfo />
          )}
        </div>
        <div className={style.addPOCDtlBtn}>
          {error == true && (
            <p className="font16-m">Want to add another member instead?</p>
          )}
          <ButtonItem
            title="Add Another Member"
            size="small"
            variante="ghost"
            onClick={onClick}
          />
        </div>
      </div>
    </>
  );
}
