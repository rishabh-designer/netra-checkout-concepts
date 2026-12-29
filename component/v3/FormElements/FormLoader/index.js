import React from "react";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import style from "./style.module.css";

export default function FormLoader() {
  return (
    <>
      <div className={style.frmLdrDiv}>
        <div className={style.frmLdrIcon}>
          <Image 
            src={`https://${NEXT_IMAGE_BASE_URL}/v3/spinner.svg`}
            alt="Loading..."
            width={50}
            height={50}
          />
        </div>
      </div>
    </>
  );
}
