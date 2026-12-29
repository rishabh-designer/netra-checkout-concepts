import React from "react";

import ButtonItem from "@/component/v3/Button";

import ListStarIcon from "@/component/v3/Icons/ListStarIcon";
import ArrowRight from "@/component/v3/Icons/ArrowRight";

import style from "./style.module.css";

export default function PositionCard({ title, sections }) {
  return (
    <>
      <div className={style.opnPstnCard}>
        <h3><i><ListStarIcon /></i>{title}</h3>
        {sections.map((section, index) => (
          <div key={index} className={style.opnPstnnCol}>
            <h4><i><ListStarIcon /></i>{section.subtitle}</h4>
            <div className={style.opnPstnList}>
              {section.items.map((item, itemIndex) => (
                <div className={style.opnPstnListCol} key={itemIndex}>
                  <div>
                    <h5>{item.title}</h5>
                    <p>{item.description}</p>
                  </div>
                  <div className={style.opnPstnListBtn}>
                    <ButtonItem
                      title="Know More"
                      rightIcon={<ArrowRight />}
                      onClick={() => window.open("https://www.linkedin.com/company/bimakavach/jobs/", "_blank")}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
