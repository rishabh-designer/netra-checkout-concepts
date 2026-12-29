import React from "react";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import style from "./style.module.css";

export default function PaymentIconCard(props) {
  const { customClass, description } = props;

  return (
    <div className={`${style.pymntIconCol} ${customClass}`}>
      <i>
        <Image
          src={`https://${NEXT_IMAGE_BASE_URL}/v4/icons/paymentInfoIcon.webp`}
          width={120}
          height={120}
          alt="Payment Info Icon"
        />
      </i>
      <p className="font24-m text-black">{description}</p>
    </div>
  );
}
