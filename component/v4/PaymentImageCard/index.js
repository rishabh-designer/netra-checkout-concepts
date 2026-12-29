import React from "react";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import style from "./style.module.css";

export default function PaymentImageCard(props) {
  const { customClass } = props;
  return (
    <>
      <div className={`${style.pymntImgCol} ${customClass}`}>
        <Image
          src={`https://${NEXT_IMAGE_BASE_URL}/v4/icons/paymentSuccessIcon.svg`}
          width={424}
          height={356}
          alt="Payment Success Icon"
          className={style.pymntImg}
        />
      </div>
    </>
  );
}
