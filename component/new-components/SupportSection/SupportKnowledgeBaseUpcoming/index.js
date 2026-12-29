import React from "react";
import Image from "next/image";

import styles from "./SupportKnowledgeBase.module.css";

export default function SupportKnowledgeBaseUpcoming() {
  return (
    <div className={styles.sprtKnwldgUcmngCard}>
      <div className={styles.sprtKnwldgUcmngMedia}>
        <Image
          src="/v4/support/knowledgeBaseUpcoming_Img.svg"
          width={418}
          height={410}
          alt="Knowledge Base Upcoming Feature"
        />
      </div>
      <div className={styles.sprtKnwldgUcmngInfo}>
        <div>
          <span className={`${styles.sprtKnwldgUcmngTag} font14-m text-white`}>
            UPCOMING FEATURE
          </span>
          <h3 className={`is-serif-i ${styles.sprtKnwldgUcmngTitle}`}>Knowledge Base</h3>
          <p className="font16-m text-secondaryLight">
            Resources to help you stay on top of your insurance
          </p>
        </div>
        <div className={styles.sprtKnwldgUcmngFoot}>
          <span className={`${styles.sprtKnwldgUcmngSoon} font12-m text-secondaryLight`}>
            Coming Soon
          </span>
        </div>
      </div>
    </div>
  );
};
