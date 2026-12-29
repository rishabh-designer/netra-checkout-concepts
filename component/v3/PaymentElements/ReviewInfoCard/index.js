import React from "react";

import ReviewQuotesIcon from "@/component/v3/Icons/ReviewQuotesIcon";
import ReviewCertifiedIcon from "@/component/v3/Icons/ReviewCertifiedIcon";
import ReviewInsuranceIcon from "@/component/v3/Icons/ReviewInsuranceIcon";

import style from "./style.module.css";

export default function ReviewInfoCard(props) {
  const { customClass } = props;
  const reviewInfoList = [
    { icon: <ReviewQuotesIcon />, title: "Personalised<br/> Instant Quotes" },
    { icon: <ReviewCertifiedIcon />, title: "IRDAI Certified<br/> Bima Experts" },
    { icon: <ReviewInsuranceIcon />, title: "Paperless<br/> Insurance Policy" },
  ];
  return (
    <>
      <div className={`${style.reviewInfoCard} ${customClass}`}>
        {reviewInfoList.map((item, index) => (
          <div className={style.reviewInfoCol} key={index}>
            <i>
              {item.icon}
            </i>
            <p dangerouslySetInnerHTML={{ __html: item.title }}></p>
          </div>
        ))}
      </div>
    </>
  );
}
