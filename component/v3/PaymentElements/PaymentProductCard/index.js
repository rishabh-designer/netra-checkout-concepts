import React from "react";
import Image from 'next/image';
import Link from 'next/link';
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import style from "./style.module.css";

export default function PaymentProductCard(props) {
  const { customClass } = props;
  return (
    <>
      <div className={`${style.pymntprdctCol} ${customClass}`}>
        <p>Growing businesses also protect against fire and construction risks. Get complete protection with:</p>
        <ul>
          <li>
            <Link href="/fire-and-burglary-insurance/">
              <h4>
                <i>
                  <Image
                    src={`https://${NEXT_IMAGE_BASE_URL}/v3/ProductIcons/Icon10.svg`}
                    width={24}
                    height={24}
                    alt="Fire Insurance"
                  />
                </i> Fire Insurance
              </h4>
              <span>
                <RightArrowIcon />
              </span>
            </Link>
          </li>
          <li>
            <Link href="/contractor-all-risk-policy/">
              <h4>
                <i>
                  <Image
                    src={`https://${NEXT_IMAGE_BASE_URL}/v3/ProductIcons/Icon3.svg`}
                    width={24}
                    height={24}
                    alt="Contractor's All Risks"
                  />
                </i> Contractor's All Risks
              </h4>
              <span>
                <RightArrowIcon />
              </span>
            </Link>
          </li>
          <li>
            <Link href="/erection-all-risk-insurance/">
              <h4>
                <i>
                  <Image
                    src={`https://${NEXT_IMAGE_BASE_URL}/v3/ProductIcons/Icon8.svg`}
                    width={24}
                    height={24}
                    alt="Erection All Risks"
                  />
                </i> Erection All Risks
              </h4>
              <span>
                <RightArrowIcon />
              </span>
            </Link>
          </li>
        </ul>
      </div>
    </>
  );
}


function RightArrowIcon(){
  return (
    <>
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M5.5 2.5L10.5 7.5L5.5 12.5" stroke="currentColor" stroke-width="1.64719" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </>
  );
}