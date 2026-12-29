import { SUPPORT_WHATSAPP_LINK } from "@/constant";
import React, { useState } from "react";
import WhatsappIcon from "@/component/v4/Icons/WhatsappIcon";
import ArrowIcon from "@/component/v4/Icons/ArrowIcon";
import style from "./style.module.css";

export default function WhatsappButton({ whatsappProductName, isMobile }) {
  const [isLoading, setIsLoading] = useState(false);

  const handleClick = () => {
    setIsLoading(true);
    const product = whatsappProductName || "Commercial Insurance";

    const message = `Hi BimaKavach,

I'm interested in learning more about ${product}. Could you connect me with a Bima Expert for more details?

Thank you!`;

    const encodedMessage = encodeURIComponent(message);

    window.open(
      `${SUPPORT_WHATSAPP_LINK}?text=${encodedMessage}`,
      "_blank"
    );

    setTimeout(() => setIsLoading(false), 3000);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && handleClick()}
      className={`${style.whtsapBtn} ${isLoading && style.whtsapLdrBtn} ${isMobile && style.whtsapMblBtn}`}
    >
      {isLoading && (
        <i>
          <ArrowIcon />
        </i>
      )}

      <div className={style.whtsapBtnInr}>
        <span>{isLoading ? "Loading..." : "WhatsApp Us"}</span>
        <i>
          {isLoading ? <div className={style.spinner}></div> : <WhatsappIcon />}
        </i>
      </div>

      {!isLoading && (
        <i>
          <ArrowIcon />
        </i>
      )}
    </div>
  );
}
