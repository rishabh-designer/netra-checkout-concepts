import React from 'react'
import Image from 'next/image'

import ArrowRight from "@/component/v3/Icons/ArrowRight";

import style from './style.module.css'

export default function WelcomeCard(props) {
  const { title, icon, count, subtitle, onClick, id, isVisible } = props;

  return (
    <>
      <div className={`${style.welcomeCard}`}>
        <h5>{title}</h5>
        <div className={`${style.welcomeCardMedia}`}>
          <Image className={`${style.welcomeCardIcon}`} src={icon} width={200} height={145} alt={title} />
        </div>
        {!isVisible == true &&
          <div className={`${style.welcomeCardMblTtl}`}>
            <div className={`${style.welcomeCardInfo}`}>
              <p>{subtitle}</p>
            </div>
          </div>
        }
        {isVisible == true &&
          <div className={`${style.welcomeCardBtm}`} id={id}>
            <div className={`${style.welcomeCardInfo}`}>
              <h3>{count}</h3>
              <p>{subtitle}</p>
            </div>
            <div className={`${style.welcomeCardBtn}`}>
              <div onClick={onClick} className={`${style.welcomeCardBtnLink}`} id={id + "_btn"}>
                <ArrowRight />
              </div>
            </div>
          </div>
        }
      </div>
    </>
  )
}
