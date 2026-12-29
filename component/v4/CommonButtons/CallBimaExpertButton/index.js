import { SUPPORT_PHONE_LINK } from "@/constant";
import React, { useContext, useState } from "react";

import CallIcon from "@/component/v4/Icons/CallIcon";
import ArrowIcon from "@/component/v4/Icons/ArrowIcon";
import StateContext from "@/StateContext";
import { trackCallBkExpertClick } from "@/utils/analytics/mixpanel";

import style from "./style.module.css";

export default function CallBimaExpertButton({ isMobile }) {
  const [isLoading, setIsLoading] = useState(false);
  const { currentClient } = useContext(StateContext);

  const handleClick = () => {
    trackCallBkExpertClick({ user: currentClient });
    setIsLoading(true);
    window.open(
      SUPPORT_PHONE_LINK
    );
    setTimeout(() => setIsLoading(false), 3000); // Reset after delay
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && handleClick()}
      className={`${style.whtsapBtn} ${isLoading && style.whtsapLdrBtn} ${isMobile && style.whtsapMblBtn}`}
    >
      {isLoading &&
        <i>
          <ArrowIcon />
        </i>
      }
      <div className={style.whtsapBtnInr}>
        <span>{isLoading ? "Loading..." : "Call a Bima Expert"}</span>
        <i>
          {isLoading ? <div className={style.spinner}></div> : <CallIcon />}
        </i>
      </div>
      {!isLoading &&
        <i>
          <ArrowIcon />
        </i>
      }
    </div>
  );
}
