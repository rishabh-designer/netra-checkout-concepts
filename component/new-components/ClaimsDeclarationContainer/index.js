import React from "react";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import styles from "./ClaimsDeclarationContainer.module.css";

export default function ClaimsDeclarationContainer({
  emptyTitle = "No claims yet",
  emptyDescription = "You’re all caught up for now. When you need to file a claim, you can start it from here.",
}) {
  return (
    <section className={styles.clmsDclrtnBlock}>
      <div className={styles.container}>
        <div className={styles.contentWrap}>
          <div className={styles.heroState}>
            <span className={styles.heroIconWrap}>
              <i>
                <Image
                  src={`https://${NEXT_IMAGE_BASE_URL}/v4/icons/shieldPrimaryIcon.svg`}
                  width={125}
                  height={125}
                  alt="Shield Icon"
                />
              </i>
            </span>
            <div className={styles.heroCopy}>
              <h3 className="font18-b text-secondary mb-0">{emptyTitle}</h3>
              <p className="font14-m text-secondaryLight mb-0">
                {emptyDescription}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
