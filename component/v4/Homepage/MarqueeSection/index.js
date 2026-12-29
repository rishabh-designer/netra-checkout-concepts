import React from "react";

import style from "./style.module.css";

export default function MarqueeSection() {
  const marqueeList = [
    "20,000+ Policies Sold",
    "25+ Insurance Partners",
    "4,000+ Businesses",
    "₹43,000 Cr. Sum Insured"
  ];

  return (
    <section className={style.marqueeSection}>
      <div className={style.marqueeSldr}>
        <div className="marquee reverse speed10">
          <div className="marqueeContent">
            {[...marqueeList, ...marqueeList].map((item, idx) => (
              <div key={`${item.id}-${idx}`} className={style.marqueeItem}>
                <i><StarIcon /></i>
                <span className="font16-b text-secondary">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const StarIcon = () => (
  <svg width="23" height="22" viewBox="0 0 23 22" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M11.5158 2.78223C11.7116 2.78223 11.8455 2.92015 11.9073 3.16151C12.103 3.90858 12.2884 4.65566 12.4842 5.40273C13.1229 7.74739 14.5033 9.24154 16.5945 9.93114C17.2332 10.138 17.8719 10.3334 18.5106 10.5403C18.7578 10.6208 18.8814 10.7702 18.8814 10.9885C18.8814 11.2069 18.7578 11.3448 18.5106 11.4253C17.7689 11.6667 17.0168 11.8735 16.2854 12.1494C14.2972 12.8965 13.0198 14.4251 12.443 16.6778C12.2575 17.3904 12.0824 18.103 11.897 18.8156C11.8249 19.0799 11.6909 19.2178 11.5055 19.2178C11.3201 19.2178 11.1759 19.0799 11.1038 18.8156C10.8874 17.9766 10.702 17.1375 10.4548 16.31C9.80577 14.1492 8.48718 12.747 6.52989 12.0804C5.84999 11.8505 5.15978 11.6437 4.46958 11.4253C4.24295 11.3563 4.10903 11.1839 4.11933 10.977C4.11933 10.7702 4.24295 10.6208 4.46958 10.5403C5.2834 10.2759 6.10752 10.0691 6.90074 9.73576C8.79622 8.9542 10.0015 7.44856 10.5475 5.2878C10.7329 4.5752 10.908 3.86261 11.0935 3.15002C11.1553 2.90865 11.3098 2.78223 11.4952 2.78223L11.5158 2.78223Z" fill="white" />
  </svg>
);
