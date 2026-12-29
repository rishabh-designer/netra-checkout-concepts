import React from "react";
import { NEXT_IMAGE_BASE_URL } from '@/utils';

import ProductInfoCard from "@/component/GHI/ProductContent/ProductInfoCard";

import style from "./style.module.css";

export default function ProductContentRight(props) {
  const { onClick } = props;

  const productInfoData = [
    {
      icon: `https://${NEXT_IMAGE_BASE_URL}/icons/answersIcon.webp`,
      title: "Answer a few Simple Questions",
    },
    {
      icon: `https://${NEXT_IMAGE_BASE_URL}/icons/quotesIcon.webp`,
      title: "Get curated Quotes in Minutes",
    },
    {
      icon: `https://${NEXT_IMAGE_BASE_URL}/icons/healthIcon.webp`,
      title: "Secure your Health Comprehensively",
    },
  ];

  return (
    <>
      <div className={`${style.prdctCntntRghtCol}`}>
        {productInfoData.map((data, index) => (
          <ProductInfoCard
            width={118}
            height={140}
            key={index}
            {...data}
            onClick={onClick}
          />
        ))}
      </div>
    </>
  );
}
