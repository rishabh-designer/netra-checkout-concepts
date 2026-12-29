import React from "react";
import { useSearchParams } from "next/navigation";

import ArrowForwardIcon from "@/component/Icons/ArrowForward";
import buttonStyle from "@/component/BIDashboard/DashboardElements/ButtonItem/style.module.css";

import style from "./style.module.css";
import ButtonItem from "@/component/v3/Button";

export default function ProposalFormFillingCard(props) {
  const { customClass, goToProposalPage, content = {} } = props;

  const cardContent = {
    ...content,
  };

  return (
    <div className={`${style.prpslFrmFlngCol} ${customClass || ""}`}>
      <div className={style.headerRow}>
        <h3 className={`${style.title} font28-b`}>
          <span className={style.titleIcon}>✓</span>
          {cardContent.title}
        </h3>
       {cardContent.stepText && (
          <span className={`${style.stepPill} font16-b`}>{cardContent.stepText}</span>
        )}
      </div>

      <div className={style.divider} />

      <p className={`${style.description} font16-r`}>{cardContent.description}</p>

      <button
        type="button"
        className={`${style.knowMoreBtn} font16-b`}
        // onClick={handleAssistanceClick}
      >
        {cardContent.knowMoreLabel}
        <ArrowForwardIcon />
      </button>

      <div className={style.actionRow}>
        <ButtonItem
          title={cardContent.actionTitle}
          type="button"
          onClick={goToProposalPage}
        >
          <ArrowForwardIcon />
        </ButtonItem>
      </div>
    </div>
  );
}
