import React from "react";
import Image from 'next/image';
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import ButtonItem from "@/component/v3/Button";

import ImageStarIcon from '@/component/v3/Icons/ImageStarIcon';
import WhatsAppIcon from "@/component/v3/Icons/NewWhatsAppIcon";

import style from "./style.module.css";

const managerContent = {
  name: "Amogh Belagali",
  image: "v3/payment/bk_amoghBelagali.webp",
  description: "Amogh is your Relationship Manager with 7+ years of insurance experience. He will explain your policy clearly, help you with claims, and solve any insurance problems you have. Contact him anytime you need support.",
  contactLink: "https://api.whatsapp.com/send/?phone=9108980035&text=Hi+BimaKavach%2C%0A%0AI%27m+interested+in+learning+more+about+Commercial+Insurance.+Could+you+connect+me+with+a+Bima+Expert+for+more+details%3F%0A%0AThank+you%21&type=phone_number&app_absent=0"
};

export default function PaymentTalkExpertCard(props) {
  const { customClass } = props;
  return (
    <>
      <div className={`${style.pymntTalkExprtCol} ${customClass}`}>
        <div className={style.pymntTalkExprtHdr}>
          <div className={style.pymntTalkExprtTtl}>
            <span>Meet your Bima Relationship Manager</span>
            <h3>{managerContent.name}</h3>
            {/* <p>VP- Customer Success</p> */}
          </div>
          <div className={style.pymntTalkExprtIcon}>
            <i>
              <Image
                src={`https://${NEXT_IMAGE_BASE_URL}/${managerContent.image}`}
                width={52}
                height={52}
                alt={managerContent.name}
                className={style.pymntTalkExprtImg}
              />
            </i>
            <span className={style.starIcon1}><ImageStarIcon /></span>
            <span className={style.starIcon2}><ImageStarIcon /></span>
          </div>
        </div>
        <div className={style.pymntTalkExprtInfo}>
          <p>{managerContent.description}</p>
          <div className={style.pymntTalkExprtBtn}>
            <ButtonItem
              id="contact-bimakavach-expert-btn"
              title={`Contact ${managerContent.name}`}
              variante="ghost"
              size="small"
              leftIcon={<WhatsAppIcon />}
              onClick={() => window.open(managerContent.contactLink, "_blank")}
            />
          </div>
        </div>
      </div>
    </>
  );
}
