import React, { useContext } from "react";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";
import StateContext from "@/StateContext";

import style from "./style.module.css";

export default function ProductSidebarCard({ customClass }) {
  const { currentProduct } = useContext(StateContext);
  return (
    <div className={`${style.proSdbrCol} ${customClass}`}>
      <div className={style.proSdbrIconWrap}>
        <Image
          src={currentProduct?.image}
          width={40}
          height={40}
          alt={currentProduct?.name || ""}
          className={style.proSdbrIcon}
          unoptimized
        />
      </div>
      <div className={style.proSdbrHdr}>
        <h4 className={style.proSdbrName}>{currentProduct?.name}</h4>
      </div>
    </div>
  );
}
