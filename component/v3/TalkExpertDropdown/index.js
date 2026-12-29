import { SUPPORT_PHONE_DISPLAY, SUPPORT_PHONE_LINK, SUPPORT_WHATSAPP_LINK } from "@/constant";
import React, { useState, useEffect, useContext } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import StateContext from "@/StateContext";
import { Dropdown } from "react-bootstrap";

import HeadPhone from "@/component/v3/Icons/HeadPhone";
import WhatsappIcon from "@/component/v3/Icons/WhatsappIcon";
import PhoneIcon from "@/component/v3/Icons/PhoneIcon";

import style from "./style.module.css";

export default function TalkExpertDropdown(props) {
  const { title, icon, width, mobile, properyNumberNo, employeeNumberNo } = props;
  return (
    <>
      <Dropdown className={`${style.hdrDrpdwnBtn} ${width === "full" ? style.hdrDrpdwnFullBtn : null} ${mobile === true ? style.hdrDrpdwnMblBtn : null}`}>
        <Dropdown.Toggle className={style.hdrDrpdwnToggle}>
          {mobile === true ? (
            null
          ) : title}
          <i>
            {icon}
          </i>
        </Dropdown.Toggle>
        <Dropdown.Menu className={style.hdrDrpList}>
          <ul>
            <li>
              <i>
                <PhoneIcon />
              </i>
              <div>
                <span>Call Us</span>
                <Link href={SUPPORT_PHONE_LINK}>
                  {SUPPORT_PHONE_DISPLAY}
                </Link>
              </div>
            </li>
            <li>
              <i>
                <WhatsappIcon />
              </i>
              <div>
                <span>WhatsApp Us</span>
                <Link
                  href={`${SUPPORT_WHATSAPP_LINK}?text=Hi%20BimaKavach%2C%0A%0AI'm%20interested%20in%20learning%20more%20about%20Commercial%20Insurance.%20Could%20you%20connect%20me%20with%20a%20Bima%20Expert%20for%20more%20details%3F%0A%0AThank%20you!`}
                  target="_blank"
                >
                  {SUPPORT_PHONE_DISPLAY}
                </Link>
              </div>
            </li>
            {properyNumberNo == true ? (
              null
            ) : (
              // <li>
              //   <i>
              //     <PhoneIcon />
              //   </i>
              //   <div>
              //     <span>For Property Insurance</span>
              //     <Link href="tel:+91-90365-54781">
              //       +91-90365-54781
              //     </Link>
              //   </div>
              // </li>
              null
            )}
            {employeeNumberNo == true ? (
              null
            ) : (
              // <li>
              //   <i>
              //     <PhoneIcon />
              //   </i>
              //   <div>
              //     <span>For Employee Benefits Insurance</span>
              //     <Link href="tel:+91-87929-30364">
              //       +91-87929-30364
              //     </Link>
              //   </div>
              // </li>
              null
            )}
          </ul>
        </Dropdown.Menu>
      </Dropdown>
    </>
  );
}
