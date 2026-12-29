import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Container } from "react-bootstrap";

import FaqBody from "./FaqBody";

import { NEXT_IMAGE_BASE_URL } from "@/utils";

import style from "./style.module.css";

function DotIcon({ width = 15 }) {
  return (
    <svg
      width={width}
      height={(width * 6) / 15}
      viewBox="0 0 15 6"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M2.61125 2.29245C2.93949 2.29245 3.20559 2.02636 3.20559 1.69811C3.20559 1.36987 3.47168 1.10377 3.79993 1.10377H5.09274C5.39754 1.10377 5.64462 0.856685 5.64462 0.551887C5.64462 0.247089 5.89171 0 6.19651 0H8.57707C8.88187 0 9.12896 0.247089 9.12896 0.551887C9.12896 0.856685 9.37605 1.10377 9.68085 1.10377H11.2524C11.5806 1.10377 11.8467 1.36987 11.8467 1.69811C11.8467 2.02636 12.1128 2.29245 12.4411 2.29245H14.066C14.4568 2.29245 14.7736 2.60923 14.7736 3C14.7736 3.39077 14.4568 3.70755 14.066 3.70755H12.4411C12.1128 3.70755 11.8467 3.97364 11.8467 4.30189C11.8467 4.63013 11.5806 4.89623 11.2524 4.89623H9.68085C9.37605 4.89623 9.12896 5.14331 9.12896 5.44811C9.12896 5.75291 8.88187 6 8.57707 6H6.19651C5.89171 6 5.64462 5.75291 5.64462 5.44811C5.64462 5.14331 5.39754 4.89623 5.09274 4.89623H3.79993C3.47168 4.89623 3.20559 4.63013 3.20559 4.30189C3.20559 3.97364 2.93949 3.70755 2.61125 3.70755H0.707547C0.316779 3.70755 0 3.39077 0 3C0 2.60923 0.31678 2.29245 0.707547 2.29245H2.61125ZM5.99306 2.98607C5.99306 3.32201 6.26539 3.59434 6.60133 3.59434H8.24194C8.57788 3.59434 8.85021 3.32201 8.85021 2.98607C8.85021 2.65013 8.57788 2.3778 8.24194 2.3778H6.60133C6.26539 2.3778 5.99306 2.65013 5.99306 2.98607Z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function FaqPage() {
  return (
    <>
      {/* ── Hero ── */}
      <section className={style.hero}>
        <Image
          src="/images/v4/common/header-gradient.webp"
          width={1440}
          height={258}
          alt=""
          aria-hidden="true"
          priority
          style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "auto", zIndex: -1, pointerEvents: "none" }}
        />
        <Container className="containerNew">
          <div className={style.heroRow}>
            <div className={style.heroText}>
              <nav className={style.breadcrumb} aria-label="Breadcrumb">
                <Link href="/" className={style.breadcrumbLink}>HOME</Link>
                <span className={style.breadcrumbSep}>/</span>
                <span className={style.breadcrumbCurrent}>FREQUENTLY ASKED QUESTIONS</span>
              </nav>

              <h1 className={style.heroTitle}>Frequently Asked Questions</h1>
            </div>

            <div className={style.shieldIcon} aria-hidden="true">
              <i>
                <Image
                  src={`https://${NEXT_IMAGE_BASE_URL}/v4/icons/shieldPrimaryLargeIcon.svg`}
                  width={37}
                  height={44}
                  alt=""
                  priority
                />
              </i>
            </div>
          </div>

          <div className={style.heroMeta}>
            <div className={style.metaItem}>
              <DotIcon width={15} />
              <span className={style.metaLabel}>Written by</span>
              <span className={style.metaValue}>BimaKavach Insurance Broking Pvt. Ltd.</span>
              <DotIcon width={15} />
            </div>
            {/* <div className={style.metaItem}>
              <DotIcon width={15} />
              <span className={style.metaLabel}>Last Updated</span>
              <span className={style.metaValue}>2024-09-01 viz. September 01, 2024</span>
              <DotIcon width={15} />
            </div> */}
          </div>
        </Container>
      </section>

      {/* ── FAQ body ── */}
      <FaqBody />
    </>
  );
}
