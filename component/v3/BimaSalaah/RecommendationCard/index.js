import React from "react";
import Image from "next/image";
import ArrowRight from "@/component/v3/Icons/ArrowRight";
import style from "./style.module.css";

export default function RecommendationCard({ icon, title, description, onClick }) {
  return (
    <div className={style.rcmndtnCard}>
      <div className={style.rcmndtnCardBody}>
        {/* Header: title + availability + product icon */}
        <div className={style.rcmndtnCardTop}>
          <div className={style.rcmndtnCardInfo}>
            <h3 className={style.rcmndtnCardTitle}>{title}</h3>
          </div>
          {icon && (
            <i className={style.rcmndtnCardIconWrap}>
              <Image src={icon} width={80} height={80} alt={title} />
            </i>
          )}
        </div>

        {/* Divider */}
        <hr className={style.rcmndtnCardDivider} />

        {/* Why section */}
        <div className={style.rcmndtnCardWhy}>
          <h4 className={style.rcmndtnCardWhyTitle}>Why?</h4>
          {description && <p className={style.rcmndtnCardWhyDesc}>{description}</p>}
        </div>
      </div>

      {/* Footer CTA */}
      {onClick && (
        <div className={style.rcmndtnCardFtr}>
          <button type="button" className={style.rcmndtnCardBtn} onClick={onClick}>
            <span>Buy Now</span>
            <i className={style.rcmndtnCardBtnIcon}><ArrowRight /></i>
          </button>
        </div>
      )}
    </div>
  );
}
