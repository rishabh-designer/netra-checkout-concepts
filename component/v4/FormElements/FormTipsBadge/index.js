import React from "react";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import style from "./style.module.css";

export default function FormTipsBadge(props) {
  const { customClass, text } = props;
  return (
    <div className={`${style.formTipBadge} ${customClass}`}>
      <i>
        <Image
          src={`https://${NEXT_IMAGE_BASE_URL}/v4/icons/formInfoIcon.webp`}
          width={32}
          height={32}
          alt="Tips Icon"
        />
      </i>
      <p className={`${style.formTipText} m-0`}>{text}</p>
    </div>
  );
}
