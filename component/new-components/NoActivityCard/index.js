import React from "react";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import styles from "./NoActivityCard.module.css";

const NoActivityCard = ({
  title = "Claim",
}) => {

  return (
    <div className={styles.noActivityCardOuter}>
      <div className={styles.noActivityCard}>
        <div className={styles.noActivityCardIcon}>
          <i>
            <Image
              src={`https://${NEXT_IMAGE_BASE_URL}/v4/icons/shieldPrimaryIcon.svg`}
              width={80}
              height={80}
              alt="Shield Icon"
            />
          </i>
        </div>
      </div>
      <p className="font14-m">{title}</p>
    </div>
  );
};

export default NoActivityCard;
