import { SUPPORT_PHONE_DISPLAY, SUPPORT_PHONE_LINK, SUPPORT_WHATSAPP_LINK } from "@/constant";
import React, { useContext } from "react";
import Link from "next/link";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";
import StateContext from "@/StateContext";

import ScheduleCallButton from "@/component/v4/CommonButtons/ScheduleCallButton";
import {
  MIXPANEL_THANK_YOU_ACTIONS,
  trackCallBkExpertClick,
  trackThankYouPageAction,
} from "@/utils/analytics/mixpanel";

import MailIcon from "@/component/v4/Icons/MailIcon";
import WhatsappIcon from "@/component/v4/Icons/WhatsappIcon";
import CallIcon from "@/component/v4/Icons/CallIcon";

import style from "./style.module.css";

export default function NeedHelpCard(props) {
  const {
    customClass,
    isCall = false,
    isSchedule = false,
    isSmall = false,
    journeyType = "",
  } = props;
  const { currentClient } = useContext(StateContext);

  const trackHelpAction = (action) => {
    if (!journeyType) return;
    trackThankYouPageAction({ action, journeyType });
  };

  const handleCallClick = () => {
    trackCallBkExpertClick({ user: currentClient });
    trackHelpAction(MIXPANEL_THANK_YOU_ACTIONS.NEED_HELP_CALL);
  };

  return (
    <div className={`${style.needHelpCol} ${isCall && style.callOnly} ${isSchedule && style.schedule} ${isSmall && style.small} ${customClass}`}>
      <div className={style.needHelpTtl}>
        <i>
          <Image
            src={isSmall ? `https://${NEXT_IMAGE_BASE_URL}/v4/icons/bimakavach-expert-small-img.webp` : `https://${NEXT_IMAGE_BASE_URL}/v4/icons/bimakavach-expert-img.webp`}
            width={isCall ? isSmall ? 61 : 138 : 166}
            height={isCall ? isSmall ? 24 : 40 : 48}
            alt="BimaKavach Experts"
          />
        </i>
        <h4 className={style.needHelpTitle}>Need Help?</h4>
        {!isSmall && (
          <p className={style.needHelpDesc}>
            {isCall
              ? "Contact our IRDAI-certified experts"
              : "For any assistance, contact our IRDAI-certified experts"}
          </p>
        )}
      </div>
      <div className={style.needHelpAction}>
        {isCall ? (
          <Link className={style.needHelpLink} href={SUPPORT_PHONE_LINK}>
            <span>{SUPPORT_PHONE_DISPLAY}</span>
            <i><CallIcon /></i>
          </Link>
        ) : (
          <>
            <Link className={style.needHelpLink} href="mailto:namaste@bimakavach.com">
              <span>namaste@bimakavach.com</span>
              <i><MailIcon /></i>
            </Link>
            <Link
              className={style.needHelpLink}
              href={`${SUPPORT_WHATSAPP_LINK}?text=Hi%20BimaKavach%2C%0A%0AI'm%20interested%20in%20learning%20more%20about%20Commercial%20Insurance.%20Could%20you%20connect%20me%20with%20a%20Bima%20Expert%20for%20more%20details%3F%0A%0AThank%20you!`}
              target="_blank"
            >
              <span>{SUPPORT_PHONE_DISPLAY}</span>
              <i><WhatsappIcon /></i>
            </Link>
            {isSchedule ? (
              <ScheduleCallButton />
            ) : (
              <Link className={style.needHelpLink} href={SUPPORT_PHONE_LINK}>
                <span>{SUPPORT_PHONE_DISPLAY}</span>
                <i><CallIcon /></i>
              </Link>
            )}
          </>
        )}
      </div>
    </div>
  );
}
