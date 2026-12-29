import React from "react";
import Image from 'next/image';
import Link from 'next/link';
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import ButtonItem from "@/component/v3/Button";
import WhatsappIcon from "@/component/v4/Icons/WhatsappIcon";
import ImageStarIcon from '@/component/v3/Icons/ImageStarIcon';

import style from "./style.module.css";

/** The relationship manager the payment success screens introduce. */
export const RELATIONSHIP_MANAGER = {
  name: "Amogh Belagali",
  image: "v3/payment/bk_amoghBelagali.webp",
  description: "Amogh has been in the insurance field for over 7 years. He can support you with your existing policies and advise you on other products to keep your business fully protected.",
  contactLink: "https://api.whatsapp.com/send/?phone=9108980035&text=Hi+BimaKavach%2C%0A%0AI%27m+interested+in+learning+more+about+Commercial+Insurance.+Could+you+connect+me+with+a+Bima+Expert+for+more+details%3F%0A%0AThank+you%21&type=phone_number&app_absent=0"
};

export default function PaymentTalkExpertCard(props) {
  const { customClass } = props;
  return (
    <div className={`${style.pymntTalkExprtCol} ${customClass}`}>
      <div className={style.pymntTalkExprtInfo}>
        <div className={style.paymentExprtHeader}>
        <div className={style.pymntTalkExprtIcon}>
          <i>
            <Image
              src={`https://${NEXT_IMAGE_BASE_URL}/${RELATIONSHIP_MANAGER.image}`}
              width={52}
              height={52}
              alt={RELATIONSHIP_MANAGER.name}
              className={style.pymntTalkExprtImg}
            />
          </i>
          <span className={style.starIcon1}><ImageStarIcon /></span>
          <span className={style.starIcon2}><ImageStarIcon /></span>
        </div>
        <div className={style.pymntTalkExprtBadge}>Your Relationship Manger</div>
        </div>

        <div className={style.pymntTalkExprtText}>
          <h3 className={`font24-b m-0 ${style.pymntTalkExprtName}`}>{RELATIONSHIP_MANAGER.name}</h3>
          <p className={`font14-m m-0 ${style.pymntTalkExprtDesc}`}>{RELATIONSHIP_MANAGER.description}</p>
        </div>
      </div>
      <div className={style.pymntTalkExprtBtn}>
        <Link href={RELATIONSHIP_MANAGER.contactLink} target="_blank">
          <ButtonItem
            id="contact-bimakavach-expert-btn"
            title="Contact Amogh Now"
            variante="white"
            size="small"
            rightIcon={<WhatsappIcon width="16" height="16" />}
          />
        </Link>
      </div>
    </div>
  );
}
