import React from "react";
import ButtonItem from "@/component/v3/Button";
import ArrowRight from "@/component/v3/Icons/ArrowRight";
import CheckFill from "@/component/Icons/CheckFill";

import styles from "./ChecklistCard.module.css";

export default function ChecklistCard({
  title,
  checklist = [],
  footerText,
  footerItems = [],
  buttonText,
  onButtonClick
}) {
  const hasFooterItems = Array.isArray(footerItems) && footerItems.length > 0;
  const hasButton = buttonText && typeof onButtonClick === "function";

  return (
    <div className={styles.checkListCard}>
      <div className={styles.checkListTop}>
        <h3 className="font18-b text-green">{title}</h3>
        <ul>
          {checklist.map((item, index) => (
            <li key={index} className="font14-m">
              <i className="text-green">
                <CheckFill />
              </i>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className={styles.checkListBtm}>
        {footerText ? (
          <p className="font14-m text-secondary">{footerText}</p>
        ) : null}

        {hasFooterItems ? (
          <div className={styles.footerMetaGrid}>
            {footerItems.map((item, index) => (
              <div key={`${item.label || "item"}-${index}`} className={styles.footerMetaCard}>
                <span className="font12-b text-gray-light">{item.label}</span>
                <p className="font14-m text-secondary mb-0">{item.value}</p>
              </div>
            ))}
          </div>
        ) : null}

        {hasButton ? (
          <ButtonItem
            title={buttonText}
            variante="blue"
            isFontNormal={true}
            size="small"
            rightIcon={<ArrowRight />}
            onClick={onButtonClick}
            className="w-100"
          />
        ) : null}
      </div>
    </div>
  );
}
