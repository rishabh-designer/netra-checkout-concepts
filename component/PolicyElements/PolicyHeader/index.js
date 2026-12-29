import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";

import LeftIcon from '@/component/GHI/Icons/IconLeft';

import style from "./style.module.css";

export default function PolicyHeader(props) {

  const { customClass, variant, coverageName, children, routeAddress } = props;

  const router = useRouter();

  const handleEditButton = (event) => {
    event.preventDefault();
    router.push(routeAddress);
  };
  return (
    <>
      <div className={`${style.policyHdrInfo} ${customClass} ${variant ? style.policyHdrSmplInfo : null}`}>
        <div>
          <div className={`${style.policyCovName}`}>
            <div>
              Coverage name <span>{coverageName}</span>
            </div>
            <div className="mt-4 mt-md-0">
              {children}
              <div className={`${style.policyEditBtn}`}>
                <a href='javascript:void(0);' onClick={handleEditButton}>
                  {variant ? (
                      <LeftIcon />
                  ) : (
                      null
                  )}
                  Edit
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
