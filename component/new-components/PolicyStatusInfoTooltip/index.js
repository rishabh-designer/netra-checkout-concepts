import React from "react";
import { OverlayTrigger, Tooltip } from "react-bootstrap";

import InfoIcon from "@/component/v3/Icons/InfoIcon";

import styles from "./style.module.css";

export default function PolicyStatusInfoTooltip({
  text,
  className = "",
  tooltipId = "policy-status-info-tooltip",
}) {
  return (
    <OverlayTrigger
      placement="top"
      popperConfig={{ strategy: "fixed" }}
      overlay={
        <Tooltip id={tooltipId} className={styles.tooltipOverlay}>
          <span className={styles.tooltipText}>{text}</span>
        </Tooltip>
      }
    >
      {({ ref, ...triggerHandler }) => (
        <button
          ref={ref}
          type="button"
          className={`${styles.trigger} ${className}`.trim()}
          aria-label={text}
          {...triggerHandler}
        >
          <InfoIcon />
        </button>
      )}
    </OverlayTrigger>
  );
}
