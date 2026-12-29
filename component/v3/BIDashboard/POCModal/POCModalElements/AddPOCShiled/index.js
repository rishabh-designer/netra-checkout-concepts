import React from "react";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import style from "./style.module.css";

export default function AddPOCShiled() {
  return (
    <>
      <div className={style.addPOCShield}>
        <i>
          <Image
            src={`https://${NEXT_IMAGE_BASE_URL}/v3/POCModal/POCShield.svg`}
            width={55}
            height={65}
            alt="Shield Icon"
            className={style.addPOCShieldImg}
          />
        </i>
      </div>
    </>
  );
}
