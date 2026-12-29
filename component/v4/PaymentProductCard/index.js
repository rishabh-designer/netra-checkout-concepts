import React, { useContext } from "react";
import Link from "next/link";

import ArrowRightIcon from "@/component/v4/Icons/ArrowRightIcon";

import style from "./style.module.css";
import StateContext from "@/StateContext";

export default function PaymentProductCard(props) {
  const { customClass } = props;
  const { currentProduct } = useContext(StateContext);

  const products =
    currentProduct?.shortName !== "WC" || currentProduct?.shortName !== "MOP"
      ? [
        {
          title: "Cyber Insurance",
          description: "Protects businesses when cyber threats lead to financial damages",
          href: "/cyber-insurance",
        },
        {
          title: "Directors and Officers",
          description: "Protects executives when business decisions lead to lawsuits",
          href: "/directors-and-officers-insurance",
        },
        {
          title: "Professional Indemnity",
          description: "Protects professionals if their work causes loss or damage to clients",
          href: "/professional-indemnity-insurance",
        },
      ]
      : [
        {
          title: "Fire Insurance",
          description: "Protects business property & assets from damage caused by fire",
          href: "/fire-and-burglary-insurance",
        },
        {
          title: "Contractor's All Risks",
          description: "Protects contractors when construction projects cause damage or injury",
          href: "/contractor-all-risk-policy",
        },
        {
          title: "Erection All Risks",
          description: "Protects contractors when equipment setup causes damage or injury",
          href: "/erection-all-risk-insurance",
        },
      ];

  return (
    <div className={`${style.pymntProCol} ${customClass}`}>
      <h3 className={style.pymntProTitle}>You May Also Buy</h3>
      <div className={style.pymntProList}>
        {products.map((product, index) => (
          <Link href={product.href || "#"} key={index} className={style.pymntProItem}>
            <div className={style.pymntProItemText}>
              <p className={style.pymntProItemName}>{product.title}</p>
              <p className={style.pymntProItemDesc}>{product.description}</p>
            </div>
            <i className={style.pymntProItemArrow}>
              <ArrowRightIcon />
            </i>
          </Link>
        ))}
      </div>
    </div>
  );
}
