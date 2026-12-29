import React from "react";
import Image from "next/image";

import BadgeInstant from "@/component/v4/BadgeInstant";
import BadgePaperPolicy from "@/component/v4/BadgePaperPolicy";

import InstantIcon from "@/component/v4/Icons/InstantIcon";

import style from "./style.module.css";

export default function QuoteCard(props) {
  const {
    customClass,
    iconOfInsurer,
    nameOfInsurer,
    isInstant,
    helpText,
    helpTextValue,
    premiumAmount,
    variant = 2,
    onClick,
    isLoading = false,
  } = props;

  return (
    <>
      <div
        className={`${style.quoteCardCol} ${
          variant === 2 ? style.quoteCardCol2 : null
        } ${customClass}`}
        onClick={onClick}
      >
        {variant === 2 ? (
          <div className={style.quoteFolderBg}>
            <QuoteFolderBg />
          </div>
        ) : null}
        <div className={style.quoteCardHdr}>
          {variant === 1 ? (
            <>
              <div>
                <span className="font12-m text-secondaryLight">
                  Insurance Company
                </span>
                <span className="font14-b text-black-regular d-block">
                  {nameOfInsurer}
                </span>
              </div>
              <i>
                <Image
                  src={iconOfInsurer}
                  width={150}
                  height={32}
                  alt={nameOfInsurer}
                />
              </i>
            </>
          ) : (
            <>
              <i>
                <Image
                  src={iconOfInsurer}
                  width={150}
                  height={32}
                  alt={nameOfInsurer}
                />
              </i>
              <span className="font16-b text-secondary">{nameOfInsurer}</span>
            </>
          )}
        </div>
        <div className={style.quoteCardBody}>
          {variant === 1 && (
            <ul>
              <li>
                <span className="font12-m text-secondaryLight">
                  Immediate Purchase
                </span>
                {isInstant ? (
                  <>
                    <span className="font14-b text-green">
                      Available{" "}
                      <i>
                        <InstantIcon />
                      </i>
                    </span>
                  </>
                ) : (
                  <span className="font14-b text-gray-extraLight">
                    Unavailable
                  </span>
                )}
              </li>
            </ul>
          )}
          <ul>
            {helpText && helpTextValue && (
              <li>
                <span className="font12-m text-secondaryLight">{helpText}</span>
                <span className="font14-b text-secondary">
                  {helpTextValue}
                </span>
              </li>
            )}
            {variant === 1 && (
              <li>
                <span className="font12-m text-secondaryLight">
                  Premium Amount
                </span>
                <span className="font14-b text-secondary">
                  ₹{premiumAmount}
                </span>
              </li>
            )}
          </ul>
          {variant === 2 && (
            <div className={style.quoteCardFtr}>
              {isInstant ? (
                <BadgeInstant customFont="font14-m" />
              ) : (
                <BadgePaperPolicy customFont="font14-m" />
              )}
              <button
                type="button"
                className="font16-b text-secondary"
                disabled={isLoading}
              >
                {isLoading ? "Loading..." : `₹${premiumAmount}`}
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

const QuoteFolderBg = () => (
  <svg
    width="550"
    height="252"
    viewBox="0 0 550 252"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <g filter="url(#filter0_i_315_8020)">
      <path
        d="M0 0.767578H440.393C447.082 0.767578 453.729 1.81603 460.093 3.87475L493.276 14.6098C499.64 16.6686 506.287 17.717 512.975 17.717H550L550 251.768H0V0.767578Z"
        fill="white"
      />
    </g>
    <path
      d="M440.394 1.26758C447.03 1.26759 453.625 2.30803 459.938 4.35059L493.122 15.0859C499.536 17.1607 506.235 18.2168 512.976 18.2168H549.5V251.268H0.5V1.26758H440.394Z"
      stroke="#CDD8F0"
    />
    <defs>
      <filter
        id="filter0_i_315_8020"
        x="0"
        y="0.767578"
        width="550"
        height="255"
        filterUnits="userSpaceOnUse"
        color-interpolation-filters="sRGB"
      >
        <feFlood flood-opacity="0" result="BackgroundImageFix" />
        <feBlend
          mode="normal"
          in="SourceGraphic"
          in2="BackgroundImageFix"
          result="shape"
        />
        <feColorMatrix
          in="SourceAlpha"
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
          result="hardAlpha"
        />
        <feOffset dy="4" />
        <feGaussianBlur stdDeviation="12" />
        <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1" />
        <feColorMatrix
          type="matrix"
          values="0 0 0 0 0.054902 0 0 0 0 0.168627 0 0 0 0 0.447059 0 0 0 0.02 0"
        />
        <feBlend
          mode="normal"
          in2="shape"
          result="effect1_innerShadow_315_8020"
        />
      </filter>
    </defs>
  </svg>
);
