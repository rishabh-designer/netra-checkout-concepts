import React from "react";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import style from "./style.module.css";

export default function ShieldIcon({ className = "" }) {
  return (
    <div className={`${style.quoteCommSucsIcon} ${className}`}>
      <i>
        <Image
          src={`https://${NEXT_IMAGE_BASE_URL}/2026/common/modal/Shield.webp`}
          width={52}
          height={60}
          alt="Shield Icon"
        />
      </i>
    </div>
  );
}
