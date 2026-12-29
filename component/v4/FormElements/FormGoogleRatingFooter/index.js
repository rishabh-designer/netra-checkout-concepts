import React from "react";

import style from "./style.module.css";

export default function FormGoogleRatingFooter() {
  return (
    <div className={style.frmGglRtngFtr}>
      <div className={`${style.bnrRtngCol}`}>
        <div className={style.bnrRtngTxt}>
          <span className="font24-m heading-i-sb-font text-secondary">4,000+</span>
          <p className="font14-m text-secondaryLight">Clients Served</p>
        </div>
        <i></i>
        <div className={style.bnrRtngTxt}>
          <span className="font24-m heading-i-sb-font text-secondary">₹43,000+ Cr<span className="text-secondaryLight">*</span></span>
          <p className="font14-m text-secondaryLight">Total Sum Insured</p>
        </div>
        <i></i>
        <div className={style.bnrRtngTxt}>
          <span className="font24-m heading-i-sb-font text-secondary">
            4.8{" "}
            <i>
              <RatingStarIcon />
            </i>
          </span>
          <p className="font14-m text-secondaryLight">on Google</p>
        </div>
      </div>
    </div>
  );
}

const RatingStarIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="21" height="21" viewBox="0 0 21 21" fill="none">
    <path d="M7.65316 3.90838C8.91981 1.63613 9.55314 0.5 10.5 0.5C11.4469 0.5 12.0802 1.63612 13.3468 3.90837L13.6745 4.49623C14.0345 5.14193 14.2144 5.46479 14.4951 5.67781C14.7757 5.89083 15.1251 5.9699 15.8241 6.12805L16.4605 6.27203C18.9201 6.82856 20.15 7.10682 20.4426 8.04773C20.7352 8.98864 19.8968 9.96907 18.2199 11.9299L17.7861 12.4372C17.3096 12.9944 17.0713 13.273 16.9641 13.6177C16.857 13.9624 16.893 14.3341 16.965 15.0776L17.0306 15.7544C17.2841 18.3706 17.4109 19.6787 16.6449 20.2602C15.8788 20.8417 14.7273 20.3115 12.4243 19.2512L11.8285 18.9768C11.1741 18.6755 10.8469 18.5248 10.5 18.5248C10.1531 18.5248 9.82593 18.6755 9.17149 18.9768L8.57567 19.2512C6.27268 20.3115 5.12118 20.8417 4.35515 20.2602C3.58912 19.6787 3.71588 18.3706 3.9694 15.7544L4.03498 15.0776C4.10703 14.3341 4.14305 13.9624 4.03586 13.6177C3.92868 13.273 3.69043 12.9944 3.21392 12.4372L2.7801 11.9299C1.10325 9.96907 0.264825 8.98864 0.557421 8.04773C0.850017 7.10682 2.07986 6.82856 4.53954 6.27203L5.17589 6.12805C5.87485 5.9699 6.22433 5.89083 6.50494 5.67781C6.78555 5.46479 6.96553 5.14194 7.32547 4.49623L7.65316 3.90838Z" fill="url(#paint0_linear_4521_170470)" />
    <defs>
      <linearGradient id="paint0_linear_4521_170470" x1="10.5" y1="0.5" x2="10.5" y2="20.5" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FFCC4F" />
        <stop offset="0.754808" stopColor="#FFB400" />
        <stop offset="1" stopColor="#E19F00" />
      </linearGradient>
    </defs>
  </svg>
);