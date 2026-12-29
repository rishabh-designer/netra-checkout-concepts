import React from "react";

import style from "./style.module.css";

export default function OrderInfoCard(props) {
  const { customClass, price, gst, total, stamp_duty } = props;
  return (
    <>
      <div className={`${style.pymntInfoCol} ${customClass}`}>
        <h4>Price Details</h4>
        <div className={style.pymntInfoList}>
          <ul>
            <li>
              <span>Premium</span>
              <p>₹ {price}</p>
            </li>
            {gst && (
              <li>
                <span>GST (18%)</span>
                <p>₹ {gst}</p>
              </li>
            )}
            {stamp_duty ? (
              <li>
                <span>Stamp Duty</span>
                <p>₹ {stamp_duty}</p>
              </li>
            ) : null}
            <li className={style.total}>
              <span>Total</span>
              <p>₹ {total}</p>
            </li>
          </ul>
        </div>
      </div>
    </>
  );
}
