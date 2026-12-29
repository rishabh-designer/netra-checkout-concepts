import React from "react";
import { useRouter } from "next/router";

import styles from "./DashboardFooter.module.css";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

export default function DashboardFooter(props) {
  const router = useRouter();
  return (
    <footer className={styles.dashboardFooter}>
      <div className={styles.container}>
        <div className={styles.footerContent}>
          <div className={styles.footerLogo}>
            <button
              type="button"
              className={styles.logoButton}
              onClick={() => router.push("/dashboard")}
              aria-label="Go to dashboard home"
            >
              <i>
                 <img
                    src={`https://${NEXT_IMAGE_BASE_URL}/2026/common/logo/bk-small.svg`}
                    alt="BimaKavach"
                    width={52}
                    height={48}
                    loading="lazy"
                    className={styles.logoImage}
                />
              </i>
            </button>
          </div>
          <div className={styles.footerBorder}></div>
        </div>
      </div>
    </footer>
  );
}
