import { SUPPORT_PHONE_LINK } from "@/constant";
import React from "react";
import Image from 'next/image'
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import ButtonItem from "@/component/v3/Button";

import style from "./style.module.css";

export default function PaymentContactSupport(props) {
  const { customClass } = props;
  return (
    <>
      <div className={`${style.pymntCntctSprtCol} ${customClass}`}>
        <i>
          <Image
            src={`https://${NEXT_IMAGE_BASE_URL}/v3/payment/bk_contactSupport.webp`}
            width={170}
            height={40}
            alt="BimaKavach Contact Support"
            className={style.pymntCntctSprtImg}
          />
        </i>
        <div className="d-none d-md-block">
          <ButtonItem
            id="contact-support-btn"
            title="Contact Support"
            variante="ghost"
            size="small"
            onClick={() => window.location.href = SUPPORT_PHONE_LINK}
          />
        </div>
        <div className="d-md-none">
          <ButtonItem
            id="contact-support-btn"
            title="Contact Support"
            variante="ghost"
            size="btnLarge"
            onClick={() => window.location.href = SUPPORT_PHONE_LINK}
          />
        </div>
      </div>
    </>
  );
}
