import React from "react";

import styles from "./GreetingSection.module.css";

const GreetingSection = ({ userName = "Rishabh" }) => {
  const handleAction = (label) => {
    console.log("Action button clicked:", label);
  };

  const displayName = userName?.trim() || "Rishabh";

  return (
    <section className={styles.greetingSection}>
      <div className={styles.container}>
        <div className={styles.greetingCard}>
          <div className={styles.greetingHeader}>
            <h1 className="is-serif-i">
              Namaskar, {displayName}
            </h1>
            <p className="font18-m text-secondaryLight">
              Everything you need to manage your insurance, all in one place
            </p>
          </div>

          {/* <div className={styles.greetingActions}>
            <div className={`font16-b text-blue ${styles.actionTitle}`}>Top Actions</div>
            <div className={styles.actionButtons}>
              <button
                className={styles.actionBtn}
                onClick={() => handleAction("View Recent Activity")}
              >
                <div className={styles.actionBtnIcon}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <g clip-path="url(#clip0_2167_71039)">
                      <path opacity="0.5" d="M1.66406 10.1703C1.66406 8.26323 1.66406 7.30972 2.09673 6.51928C2.5294 5.72883 3.31985 5.23825 4.90076 4.2571L6.56742 3.22272C8.23855 2.18557 9.07412 1.66699 9.9974 1.66699C10.9207 1.66699 11.7562 2.18557 13.4274 3.22272L15.094 4.2571C16.6749 5.23825 17.4654 5.72883 17.8981 6.51928C18.3307 7.30972 18.3307 8.26323 18.3307 10.1703V11.4378C18.3307 14.6885 18.3307 16.3139 17.3544 17.3238C16.3781 18.3337 14.8068 18.3337 11.6641 18.3337H8.33073C5.18803 18.3337 3.61668 18.3337 2.64037 17.3238C1.66406 16.3139 1.66406 14.6885 1.66406 11.4378V10.1703Z" stroke="white" stroke-width="1.5" />
                      <path d="M12.5 15H7.5" stroke="white" stroke-width="1.5" stroke-linecap="round" />
                    </g>
                    <defs>
                      <clipPath id="clip0_2167_71039">
                        <rect width="20" height="20" fill="white" />
                      </clipPath>
                    </defs>
                  </svg>
                </div>
                <div className={styles.actionBtnContent}>
                  <div className={`font16-b text-secondary ${styles.actionBtnTitle} `}>
                    View Recent Activity
                  </div>
                  <div className={`font12-m text-gray-light ${styles.actionBtnSubtitle} `}>
                    Updates since you last checked
                  </div>
                </div>
              </button>

              <button
                className={styles.actionBtn}
                onClick={() => handleAction("Check for New Documents")}
              >
                <div className={styles.actionBtnIcon}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <g clip-path="url(#clip0_2167_71039)">
                      <path opacity="0.5" d="M1.66406 10.1703C1.66406 8.26323 1.66406 7.30972 2.09673 6.51928C2.5294 5.72883 3.31985 5.23825 4.90076 4.2571L6.56742 3.22272C8.23855 2.18557 9.07412 1.66699 9.9974 1.66699C10.9207 1.66699 11.7562 2.18557 13.4274 3.22272L15.094 4.2571C16.6749 5.23825 17.4654 5.72883 17.8981 6.51928C18.3307 7.30972 18.3307 8.26323 18.3307 10.1703V11.4378C18.3307 14.6885 18.3307 16.3139 17.3544 17.3238C16.3781 18.3337 14.8068 18.3337 11.6641 18.3337H8.33073C5.18803 18.3337 3.61668 18.3337 2.64037 17.3238C1.66406 16.3139 1.66406 14.6885 1.66406 11.4378V10.1703Z" stroke="white" stroke-width="1.5" />
                      <path d="M12.5 15H7.5" stroke="white" stroke-width="1.5" stroke-linecap="round" />
                    </g>
                    <defs>
                      <clipPath id="clip0_2167_71039">
                        <rect width="20" height="20" fill="white" />
                      </clipPath>
                    </defs>
                  </svg>
                </div>
                <div className={styles.actionBtnContent}>
                  <div className={`font16-b text-secondary ${styles.actionBtnTitle} `}>
                    Check for New Documents
                  </div>
                  <div className={`font12-m text-gray-light ${styles.actionBtnSubtitle} `}>
                    Have a look in your Document Vault
                  </div>
                </div>
              </button>
            </div>
          </div> */}
        </div>
      </div>
    </section>
  );
};

export default GreetingSection;
