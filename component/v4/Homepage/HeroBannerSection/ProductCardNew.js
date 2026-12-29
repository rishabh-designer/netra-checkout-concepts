import React, { useContext } from "react";

import Image from "next/image";
import Link from "next/link";

import InstantIcon from "@/component/v4/Icons/InstantIcon";
import ShieldFillIcon from "@/component/v4/Icons/ShieldFillIcon";
import StateContext from "@/StateContext";
import { trackProductSelected } from "@/utils/analytics/mixpanel";

import style from "./style.module.css";

export default function ProductCardNew({ customClass, icon, title, url, shortName, instantPurchase = false, altText }) {
  const { productList } = useContext(StateContext);
  const product = productList?.find((item) => item.shortName === shortName);

  return (
    <>
      <div className={`fade-in ${style.newProCol} ${style[customClass]}`}>
        <Link
          href={url}
          prefetch={false}
          onClick={() =>
            trackProductSelected(
              product || { title: title?.replace(/<br\s*\/?>/g, " ") },
              "homepage"
            )
          }
        >
          <div className={style.newProTop}>
            <p dangerouslySetInnerHTML={{ __html: title }} className="font18-b text-black-regular fade-in"></p>
            <div className={style.newProIcon}>
              <i>
                <Image
                  src={icon}
                  width={80}
                  height={80}
                  alt={altText}
                  loading="eager"
                  fetchPriority="high"
                  className="fade-in"
                />
              </i>
            </div>
          </div>
          <div className={`${style.newProBadge} ${instantPurchase ? style.instantBadge : ''}`}>
            {instantPurchase ? (
              <>
                <i>
                  <InstantIcon />
                </i>
                <span className="font14-m text-green">Immediate Purchase</span>
              </>
            ) : (
              <>
                <i>
                  <ShieldFillIcon />
                </i>
                <span className="font14-m text-secondary">Paperless Policy</span>
              </>
            )}
          </div>
        </Link>
      </div >
    </>
  );
}
