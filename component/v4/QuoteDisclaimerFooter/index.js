import { SUPPORT_PHONE, SUPPORT_PHONE_LINK } from "@/constant";
import React, { useState } from "react";
import Link from "next/link";

import styles from "./style.module.css";

/**
 * QuoteDisclaimerFooter — collapsible disclaimer footer for the
 * shop-coverages quotes page (Figma node 5109:85834).
 *
 * Header row ("Disclaimer" + chevron toggle) with a bottom divider, followed
 * by the regulatory disclaimer paragraphs. Defaults to open.
 */
export default function QuoteDisclaimerFooter({ className = "" }) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <section className={`${styles.disclaimer} ${className}`}>
      <div className={styles.headerBlock}>
        <button
          type="button"
          className={styles.headerRow}
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
        >
          <span className={styles.title}>Disclaimer</span>
          <span
            className={`${styles.chevronBox} ${isOpen ? styles.chevronBoxOpen : ""}`}
            aria-hidden="true"
          >
            <ChevronDown />
          </span>
        </button>
      </div>

      {isOpen && (
        <div className={styles.body}>
          <p className={styles.note}>
            BimaKavach Insurance Broking Pvt. Ltd. | CIN- BimaKavach Insurance
            Broking Pvt. Ltd. CIN: U66010MP2022PTC059393 Registered Office: No.
            601, Plot No. RCM-09, Scheme No. 140, Sector-E, Shanti Dazzle
            Building, Indore, Madhya Pradesh – 452016.
          </p>
          <p className={styles.note}>
            Phone No.-{" "}
            <Link href={SUPPORT_PHONE_LINK}>{SUPPORT_PHONE}</Link> | Email-{" "}
            <Link href="mailto:namaste@bimakavach.com">
              namaste@bimakavach.com
            </Link>
            .
          </p>
          <p className={styles.note}>
            BimaKavach Insurance Broking Pvt. Ltd. is registered with the
            Insurance Regulatory and Development Authority of India (IRDAI) as a
            Direct Insurance Broker (General) bearing Certificate of Registration
            No. 901 and Registration Code No. IRDAI/DB 985/2022.
          </p>
          <p className={styles.note}>
            The Company holds a Perpetual Certificate of Registration, subject to
            continued compliance with the Insurance Act, 1938, the applicable
            IRDAI Regulations, as amended from time to time, and payment of the
            prescribed annual regulatory fees.
          </p>
          <p className={styles.note}>
            By submitting information through this website, you expressly
            authorize BimaKavach Insurance Broking Pvt. Ltd. to collect, process,
            verify and share such information with insurers, service providers
            and other authorised entities solely for the purpose of providing
            insurance quotations, policy issuance, policy servicing and claims
            assistance, in accordance with applicable laws and our Privacy Policy.
          </p>
          <p className={styles.note}>
            The information, quotations, premiums and policy terms displayed on
            this website are based on information provided by insurers. Final
            acceptance of risk, premium determination, policy issuance and
            coverage remain subject to the underwriting guidelines, risk
            assessment and approval of the respective insurer.
          </p>
          <p className={styles.note}>
            Premiums displayed are indicative unless expressly confirmed by the
            insurer. Certain proposals may require additional information,
            medical examination, inspection or underwriting review, which may
            result in revised terms, conditions or premium.
          </p>
        </div>
      )}
    </section>
  );
}

function ChevronDown() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M2.25 4.125L6 7.875L9.75 4.125"
        stroke="#0E2B72"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
