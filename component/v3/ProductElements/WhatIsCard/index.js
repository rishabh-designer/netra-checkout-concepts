import React from "react";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import style from "./style.module.css";

export default function WhatIsCard({ title, description, fileName }) {
  return (
    <>
      <div className={style.whatIsCol}>
        <div className={style.whatIsInrCol}>
          <div className={style.whatIsInrBg} style={{backgroundImage: `url('https://${NEXT_IMAGE_BASE_URL}/v3/ProductImages/${fileName}')`}}></div>
          <div className={style.whatIsTtl}>
            <h3>{title}</h3>
            <p>{description}</p>
          </div>
        </div>
      </div>
    </>
  );
}