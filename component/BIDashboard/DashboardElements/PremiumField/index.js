import React from 'react'

import RupeeIcon from "@/component/BIDashboard/Icons/IconRupee";

import style from './style.module.css'

export default function PremiumField(props) {
  const {title, cost, gst} = props;

  return (
    <>
      <div className={`${style.premiumFieldDiv}`}>
        <div className={`${style.premiumField}`}>
          <p>{title}</p>
          {cost !== "GET QUOTE" ? <span>INR {cost} {gst == 'true' ? (<small>+ 18% GST</small>) : ( null )}</span> : <span><i></i>{cost}</span>}
        </div>
      </div>
    </>
  )
}
