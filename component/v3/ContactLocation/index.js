import { SUPPORT_WHATSAPP_LINK } from "@/constant";
import React from "react";
import Link from "next/link";

import WhatsAppColorIcon from "@/component/v3/Icons/WhatsAppColorIcon";
import EmailNewIcon from "@/component/v3/Icons/EmailNewIcon";

import style from "./style.module.css";

export default function ContactLocation({
  customClass,
  icon,
  title,
  description,
  items,
  link,
}) {
  const isEmail = (str) => /\S+@\S+\.\S+/.test(str);
  const isWhatsApp = (str) => str.toLowerCase().includes("whatsapp");

  const formatWhatsAppLink = () => `${SUPPORT_WHATSAPP_LINK}?text=Hi%20BimaKavach%2C%0A%0AI'm%20interested%20in%20learning%20more%20about%20Commercial%20Insurance.%20Could%20you%20connect%20me%20with%20a%20Bima%20Expert%20for%20more%20details%3F%0A%0AThank%20you!`;
  return (
    <>
      <div className={`${style.cntctLctnCol} ${customClass}`}>
        <div className={style.cntctLctnHdng}>
          <i>{icon}</i>
          <h4>{title}</h4>
        </div>
        <div className={style.cntctLctnCntnt}>
          {items ? (
            <>
              <ul>
                {items.map((item, index) => (
                  <li key={index}>
                    <h5>{item.title}</h5>
                    <p className={isEmail(item.description) ? style.link : ""}>
                      <Link
                        href={
                          isEmail(item.description)
                            ? `mailto:${item.description}`
                            : isWhatsApp(item.title)
                            ? formatWhatsAppLink(item.description)
                            : `tel:${item.description}`
                        }
                        target="_blank"
                      >
                        {isWhatsApp(item.title) ? (
                          <i>
                            <WhatsAppColorIcon />
                          </i>
                        ) : null}
                        {isEmail(item.description) ? (
                          <i>
                            <EmailNewIcon />
                          </i>
                        ) : null}
                        {item.description}
                      </Link>
                    </p>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p>
              <Link target="_blank" href={link}>{description}</Link>
            </p>
          )}
        </div>
      </div>
    </>
  );
}
