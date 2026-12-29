import React, { useEffect, useState } from "react";
import Image from "next/image";

import OrderInfoCard from "@/component/v3/PaymentElements/OrderInfoCard";

import ShieldIcon from "@/component/v3/Icons/ShieldIcon";
import ArrowDown from "@/component/v3/Icons/ArrowDown";
import InstantIcon from "@/component/v3/Icons/InstantIcon";

import style from "./style.module.css";
import { getSessionStorage, numberWithCommas, SessionItem } from "@/utils";

export default function OrderSummaryCard(props) {
  const {
    iconOfInsurer,
    nameOfInsurer,
    iconOfProduct,
    nameOfProduct,
    descriptionOfProduct,
    limitOfLiabilityOfProduct,
    annualTurnoverOfProduct,
    price,
    gst,
    total,
    children,
    productId,
    stamp_duty
  } = props;
  const [limitOfLiability, setLimitOfLiability] = useState("");
  const [annualTurnover, setAnnualTurnover] = useState("");
  const [isVisible, setIsVisible] = useState(false);

  const toggleVisibility = () => {
    setIsVisible(!isVisible);
  };

  useEffect(() => {
    if (productId < 7) {
      setLimitOfLiability(
        limitOfLiabilityOfProduct ||
        getSessionStorage(SessionItem.LIMIT_OF_LIABILITY)?.name
      );
      setAnnualTurnover(
        annualTurnoverOfProduct ||
        getSessionStorage(SessionItem.ANNUAL_TURNOVER)?.name
      );
    }
  }, []);

  return (
    <>
      <div className={style.orderCard}>
        <div
          className={`${style.orderCard} ${isVisible ? style.orderCollapsedCard : ""
            }`}
        >
          <div className={style.orderCardBdy}>
            <div className={style.orderSmmryCol}>
              <div className={style.orderSmmryHdr}>
                <div>
                  <div className={`${style.orderSmmryExclusive}`}>
                    <span>
                      Exclusive Quote{" "}
                      <i>
                        <ShieldIcon />
                      </i>
                    </span>
                  </div>
                  <div className={`${style.orderSmmryInstant}`}>
                    <span>
                      Instant Purchase{" "}
                      <i className="blinking">
                        <InstantIcon />
                      </i>
                    </span>
                  </div>
                </div>
                <div className={style.orderSmmryInsurer}>
                  <i>
                    <Image
                      src={iconOfInsurer}
                      width={40}
                      height={40}
                      alt={nameOfInsurer}
                    />
                  </i>
                </div>
              </div>
              <div className={style.orderSmmryInfo}>
                <i>
                  <Image
                    src={iconOfProduct}
                    width={56}
                    height={56}
                    alt={nameOfProduct}
                  />
                </i>
                <h4>{nameOfProduct}</h4>
                <p>{descriptionOfProduct}</p>
              </div>
              {limitOfLiability && (
                <div className={style.orderSmmryFtr}>
                  <div>
                    <span>Limit of Liability</span>
                    <p>{limitOfLiability}</p>
                  </div>
                  <div>
                    <span>Annual Turnover</span>
                    <p>{annualTurnover}</p>
                  </div>
                </div>
              )}
            </div>
            <OrderInfoCard
              price={numberWithCommas(price)}
              gst={numberWithCommas(gst)}
              total={numberWithCommas(total)}
              stamp_duty={numberWithCommas(stamp_duty)}
              customClass="mt-4"
            />
          </div>
          <div className={style.orderCardFtr}>
            <div className={style.orderCardFtrTop}>
              <div className={style.orderCardFtrPrc}>
                <p>Total Premium</p>
                <span>₹ {numberWithCommas(total)}</span>
              </div>
              <div className={style.orderCardFtrActn}>
                <span
                  className={style.orderCardActionBtn}
                  onClick={toggleVisibility}
                >
                  <ArrowDown />
                </span>
              </div>
            </div>
            <div className={style.orderCardFtrBtns}>{children}</div>
          </div>
        </div>
      </div>
    </>
  );
}
