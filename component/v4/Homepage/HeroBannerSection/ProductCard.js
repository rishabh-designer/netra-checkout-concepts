import React, { useState, useEffect } from "react";

import Image from "next/image";
import Link from "next/link";

import InstantIcon from "@/component/v4/Icons/InstantIcon";
import ShieldFillIcon from "@/component/v4/Icons/ShieldFillIcon";

import style from "./style.module.css";

export default function ProductCard({ category, icon, title, startingPrice, url, instantPurchase = false, altText }) {
  const [showPrice, setShowPrice] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setShowPrice(true); // First toggle after 2s

      const interval = setInterval(() => {
        setShowPrice((prev) => !prev);
      }, 3000);

      // Cleanup interval
      return () => clearInterval(interval);
    }, 2000); // first change after 2s

    // Cleanup timeout
    return () => clearTimeout(timeout);
  }, []);

  return (
    <>
      <div className={`fade-in ${style.heroProCol} ${category === "liability" && style.liability} ${category === "property" && style.property} ${category === "engineering" && style.engineering} ${category === "marine" && style.marine} ${category === "employee" && style.employee}`}>
        <div className={`fade-in ${style.heroProBg}`}>
          <i className={style.heroProDsktpImg}>
            <ProCardBg />
          </i>
          <i className={style.heroProMblImg}>
            <ProCardMblBg />
          </i>
        </div>
        <Link href={url} prefetch={false}>
          <div className={`${style.heroProTop} ${showPrice && style.badgeAnimate}`}>
            {instantPurchase ? (
              <>
                <div className={`${style.heroProBadge} fade-in ${instantPurchase && style.instant}`}>
                  <div className={style.badgeStatic}>
                    <i>
                      <InstantIcon />
                    </i>
                    <span>Immediate Purchase</span>
                  </div>
                  <div className={style.badgeHover}>
                    <i>
                      <InstantIcon />
                    </i>
                    <div className={style.heroProPrice}>
                      <span>Starting from</span><strong>₹{startingPrice}</strong><i>*</i>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className={`${style.heroProBadge} fade-in`}>
                  <div className={style.badgeStatic}>
                    <i>
                      <ShieldFillIcon fill="#000" />
                    </i>
                    <span>Paperless Policy</span>
                  </div>
                  <div className={style.badgeHover}>
                    <i>
                      <ShieldFillIcon />
                    </i>
                    <div className={style.heroProPrice}>
                      <span>Starting from</span><strong>₹{startingPrice}</strong><i>*</i>
                    </div>
                  </div>
                </div>
              </>
            )}
            <div className={style.heroProIcon}>
              <i>
                <Image
                  src={icon}
                  width={48}
                  height={48}
                  alt={altText}
                  loading="lazy"
                  fetchPriority="low"
                  className="fade-in"
                />
              </i>
            </div>
          </div>
          <div className={style.heroProTtl}>
            <h4 dangerouslySetInnerHTML={{ __html: title }} className="font18-b text-secondary fade-in"></h4>
          </div>
          <div className={style.heroProArrow}>
            <i>
              <ArrowIcon />
            </i>
          </div>
        </Link>
      </div>
    </>
  );
}

const ProCardBg = () => (
  <svg width="250" height="166" viewBox="0 0 250 166" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M4.52248e-05 32C4.74208e-05 20.7989 4.85188e-05 15.1984 2.17992 10.9202C4.09739 7.15692 7.157 4.09731 10.9202 2.17985C15.1985 -2.1605e-05 20.799 -1.98218e-05 32.0001 -1.62555e-05L217.166 4.26995e-05C228.367 4.62658e-05 233.968 4.80489e-05 238.246 2.17992C242.009 4.09739 245.069 7.157 246.986 10.9202C249.166 15.1985 249.166 20.799 249.166 32V78.6654C249.166 83.6039 249.166 86.0731 248.604 88.3943C248.105 90.4521 247.283 92.4177 246.168 94.2176C244.91 96.2479 243.152 97.9817 239.636 101.449L214.687 126.054L181.3 157.347C177.889 160.545 176.183 162.143 174.222 163.285C172.484 164.297 170.602 165.041 168.641 165.491C166.43 165.999 164.092 165.999 159.417 165.999H32.0001C20.799 165.999 15.1984 165.999 10.9202 163.82C7.15697 161.902 4.09736 158.843 2.17989 155.079C2.19339e-05 150.801 2.30319e-05 145.201 2.52279e-05 133.999L4.52248e-05 32Z" fill="url(#paint0_linear_4944_19680)" />
    <defs>
      <linearGradient id="paint0_linear_4944_19680" x1="-1.38446e-05" y1="-142.278" x2="247.103" y2="124.788" gradientUnits="userSpaceOnUse">
        <stop stopColor="currentColor" />
        <stop offset="0.291857" stopColor="white" />
      </linearGradient>
    </defs>
  </svg>
);

const ProCardMblBg = () => (
  <svg width="170" height="166" viewBox="0 0 170 166" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M2.62656e-05 32.0252C2.84631e-05 20.8162 2.95619e-05 15.2117 2.18205 10.9317C4.10138 7.16704 7.16384 4.107 10.9301 2.19063C15.2117 0.0119929 20.8162 0.0164114 32.0253 0.0252486L138.025 0.108819C149.218 0.117643 154.815 0.122056 159.09 2.30315C162.85 4.22171 165.907 7.2809 167.822 11.0427C170 15.3192 170 20.9157 170 32.1088V78.7994C170 83.7379 170 86.2071 169.438 88.5283C168.939 90.5861 168.117 92.5517 167.002 94.3516C165.744 96.3818 163.986 98.1157 160.47 101.583L135.521 126.188L102.154 157.463C98.7352 160.667 97.0261 162.269 95.061 163.411C93.3184 164.425 91.4326 165.169 89.4676 165.618C87.2517 166.125 84.9091 166.122 80.224 166.115L31.9539 166.046C20.7674 166.029 15.1742 166.021 10.9022 163.839C7.14442 161.92 4.09 158.861 2.17595 155.1C2.97489e-06 150.825 4.07145e-06 145.232 6.26455e-06 134.046L2.62656e-05 32.0252Z" fill="url(#paint0_linear_4521_175491)" />
    <defs>
      <linearGradient id="paint0_linear_4521_175491" x1="0.166105" y1="-158.042" x2="275.369" y2="109.546" gradientUnits="userSpaceOnUse">
        <stop stopColor="currentColor" />
        <stop offset="0.291857" stopColor="white" />
      </linearGradient>
    </defs>
  </svg>
);

const ArrowIcon = () => (
  <svg width="23" height="23" viewBox="0 0 23 23" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g clipPath="url(#clip0_4521_170498)">
      <path d="M5.9248 9.82617L12.9862 9.4561L13.3563 16.5175" stroke="currentColor" strokeWidth="1.64719" strokeLinecap="round" strokeLinejoin="round" />
    </g>
    <defs>
      <clipPath id="clip0_4521_170498">
        <rect width="16" height="16" fill="white" transform="translate(0.015625 11.9062) rotate(-48)" />
      </clipPath>
    </defs>
  </svg>
);