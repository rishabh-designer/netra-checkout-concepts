import React, { useState } from "react";
import Link from "next/link";

import ButtonItem from "@/component/v3/Button";

import AdminIcon from "@/component/v3/Icons/AdminIcon";
import ArrowDown from "@/component/v3/Icons/ArrowDown";
import DashboardIcon from "@/component/v3/Icons/DashboardIcon";

import style from "./style.module.css";
import CheckIcon from "../../Icons/CheckIcon";
export default function WherePolicyCard(props) {
  const { customClass, policyDetails } = props;

  const productId = policyDetails.subProductId
    ? policyDetails.subProductId
    : policyDetails.product;

  const [isVisible, setIsVisible] = useState(false);

  const toggleVisibility = () => {
    setIsVisible(!isVisible);
  };

  const handleClick = () => {
    window.open("/dashboard/policies", "_blank");
  };

  return (
    <>
      <div
        className={`${style.whrPlcyCard} ${
          isVisible ? style.whrPlcyCollapsedCard : ""
        } ${customClass}`}
      >
        <div className={style.whrPlcyHdr}>
          <div className={style.whrPlcyTtl}>
            <h4>What is the status of my Policy Copy?</h4>
          </div>
          <span className={style.whrPlcyActionBtn} onClick={toggleVisibility}>
            <ArrowDown />
          </span>
        </div>
        <div className={style.whrPlcyBody}>
          <p>
            You are two simple steps away from accessing your policy copy. Your
            Bima Manager will send your Quote along with your Mandate Letter.
            Please sign them to authorise the Policy Copy.
          </p>
          <ul>
            <li className={style.active}>
              <i>
                <CheckIcon />
              </i>
              <p>Select your Insurance Quote</p>
            </li>
            <li className={style.active}>
              <i>
                <CheckIcon />
              </i>
              <p>Purchase your Insurance Policy</p>
            </li>
            <li>
              <i>
                <CheckIcon />
              </i>
              <p>
                <Link
                  target="_blank"
                  href={`/dashboard/sign-quote?policyId=${policyDetails.id}`}
                >
                  Sign your Quote
                </Link>
              </p>
            </li>
            <li>
              <i>
                <CheckIcon />
              </i>
              <p>
                <Link
                  target="_blank"
                  href={`/dashboard/sign-mandate-letter?policyId=${policyDetails.id}`}
                >
                  Sign your Mandate Letter
                </Link>
              </p>
            </li>
            <li>
              <i>
                <CheckIcon />
              </i>
              <p>Get your Policy Copy</p>
            </li>
          </ul>
        </div>
        <div className={style.whrPlcyFtr}>
          <p>For More Details, go to your Dashboard</p>
          <ButtonItem
            id="go-to-my-dashboard-btn"
            title="My Dashboard"
            variante="orange"
            size="small"
            leftIcon={<DashboardIcon />}
            onClick={handleClick}
          />
        </div>
      </div>
    </>
  );
}
