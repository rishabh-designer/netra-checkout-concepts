import React from "react";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import CheckIcon from "@/component/v3/Icons/CheckIcon";

import style from "./style.module.css";

export default function WhenCard({ title, description, items, fileName }) {
  return (
    <>
      <div className={style.whenCol}>
        <div className={style.whenInrCol}>
          <div
            className={style.whenInrBg}
            style={{
              backgroundImage: `url('https://${NEXT_IMAGE_BASE_URL}/v3/ProductImages/${fileName}')`,
            }}
          ></div>
          <div className={style.whenTtl}>
            <h3>{title}</h3>
            <p>{description}</p>
            <ul>
              {items.map((item, index) => (
                <li key={index}>
                  <i>
                    <CheckIcon />
                  </i>
                  {item.text}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
