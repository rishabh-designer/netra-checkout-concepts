import { SUPPORT_PHONE, SUPPORT_PHONE_LINK } from "@/constant";
import React, { useState } from "react";
import Link from "next/link";
import style from "./style.module.css";

export default function PurchaseFlowDisclaimerFooter({ white = false }) {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <div className={`${style.dfRoot} ${white ? style.dfRootWhite : ""}`}>
      {/* ── Disclaimer section ──────────────────────────────────────── */}
      <div className={style.dfInner}>

        {/* Header row — title + toggle button */}
        <div className={style.dfHeaderRow}>
          <div className={style.dfHeaderLeft}>
            <h6 className={style.dfTitle}>Disclaimer</h6>
          </div>

          {/* Chevron icon button — 28×28, fill #F4F5F6, border #D1C6FF, radius 8px */}
          <button
            type="button"
            className={`${style.dfToggleBtn} ${isExpanded ? style.dfToggleBtnExpanded : ""}`}
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            aria-label={isExpanded ? "Collapse disclaimer" : "Expand disclaimer"}
          >
            {/* Chevron down — 7.5×3.75 inner path, color #0E2B72 */}
            <svg
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className={style.dfChevron}
            >
              <path
                d="M2.25 4.125L6 7.875L9.75 4.125"
                stroke="#0E2B72"
                strokeWidth="1.24"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>

        {/* Collapsible body ── text paragraphs */}
        {isExpanded && (
          <div className={style.dfBody}>
            <p className={style.dfTextGray}>
              BimaKavach Insurance Broking Pvt. Ltd. | CIN- BimaKavach Insurance Broking Pvt. Ltd. CIN: U66010MP2022PTC059393 Registered Office: No. 601, Plot No. RCM-09, Scheme No. 140, Sector-E, Shanti Dazzle Building, Indore, Madhya Pradesh – 452016.
            </p>

            <p className={style.dfTextGray}>
              Phone No.- <Link href={SUPPORT_PHONE_LINK}>{SUPPORT_PHONE}</Link> | Email-{" "}
              <Link href="mailto:namaste@bimakavach.com">namaste@bimakavach.com</Link>.
            </p>

            <p className={style.dfTextGray}>
              BimaKavach Insurance Broking Pvt. Ltd. is registered with the Insurance Regulatory and Development Authority of India (IRDAI) as a Direct Insurance Broker (General) bearing Certificate of Registration No. 901 and Registration Code No. IRDAI/DB 985/2022.
            </p>

            <p className={style.dfTextGray}>
              The Company holds a Perpetual Certificate of Registration, subject to continued compliance with the Insurance Act, 1938, the applicable IRDAI Regulations, as amended from time to time, and payment of the prescribed annual regulatory fees.
            </p>

            <p className={style.dfTextGray}>
              By submitting information through this website, you expressly authorize BimaKavach Insurance Broking Pvt. Ltd. to collect, process, verify and share such information with insurers, service providers and other authorised entities solely for the purpose of providing insurance quotations, policy issuance, policy servicing and claims assistance, in accordance with applicable laws and our Privacy Policy.
            </p>

            <p className={style.dfTextGray}>
              The information, quotations, premiums and policy terms displayed on this website are based on information provided by insurers. Final acceptance of risk, premium determination, policy issuance and coverage remain subject to the underwriting guidelines, risk assessment and approval of the respective insurer.
            </p>

            <p className={style.dfTextGray}>
              Premiums displayed are indicative unless expressly confirmed by the insurer. Certain proposals may require additional information, medical examination, inspection or underwriting review, which may result in revised terms, conditions or premium.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
