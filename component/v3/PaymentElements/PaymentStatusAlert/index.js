import React from "react";
import Image from 'next/image'

import AlertIcon from "@/component/v3/Icons/AlertIcon";

import style from "./style.module.css";

export default function PaymentStatusAlert(props) {
  const { customClass, fill, icon, description } = props;
  return (
    <>
      <div className={`${style.pymntStsAlrtCol} ${fill == true && style.fill} ${customClass}`}>
        <i>{icon ? icon : <AlertIcon />}</i>
        <p>{description}</p>
      </div>
    </>
  );
}
