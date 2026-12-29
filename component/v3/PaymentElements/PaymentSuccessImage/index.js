import React, { useContext } from "react";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import style from "./style.module.css";

export default function PaymentSuccessImage(props) {
  const { customClass } = props;
  return (
    <>
      <div className={`${style.pymntSuccessImg} ${customClass}`}>
        <Image
          src={`https://${NEXT_IMAGE_BASE_URL}/v3/payment/paymentSuccessIcon.svg`}
          width={472}
          height={254}
          alt="Payment Success Icon"
          className={style.pymntSuccessIcon}
        />
      </div>
    </>
  );
}
