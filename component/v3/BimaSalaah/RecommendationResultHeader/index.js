import React from "react";
import { useRouter } from "next/navigation";
import { Container } from "react-bootstrap";
import style from "./style.module.css";

export default function RecommendationResultHeader({
  isDashboard = false,
  mustHaveCount = 0,
  goodToHaveCount = 0,
  onBack,
}) {
  const router = useRouter();
  const total = mustHaveCount + goodToHaveCount;

  const handleBack = () => {
    if (onBack) onBack();
    else router.back();
  };

  return (
    <div className={`${style.rcmndtnRsltHdrOuter} ${isDashboard ? style.dashboardHdrOuter : ""}`}>
      <Container>
        <div className={style.rcmndtnRsltHdrRow}>
          {/* Left: back btn + title + description */}
          <div className={style.rcmndtnRsltHdrLeft}>
            <div className={style.rcmndtnRsltHdrTop}>
              <button
                className={style.rcmndtnBackBtn}
                onClick={handleBack}
                type="button"
                aria-label="Go back"
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path
                    d="M7.5 2L4 6L7.5 10"
                    stroke="#6F7378"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              <h2 className={style.rcmndtnRsltHdrTitle}>Analysis Report</h2>
            </div>
            <p className={style.rcmndtnRsltHdrDesc}>
              We've assessed your business based on the information you've given
              us, and have generated a customized list of product that work for
              your unique business needs. To make things easier, we've divided
              them into 2 major buckets: Must Haves & Good to Haves.
            </p>
          </div>

          {/* Right: breadcrumb + stats */}
          <div className={style.rcmndtnRsltHdrRight}>
            <nav className={style.rcmndtnBreadcrumb} aria-label="Breadcrumb">
              <span className={style.rcmndtnBcrumbItem}>Home</span>
              <span className={style.rcmndtnBcrumbSep}>/</span>
              <span className={`${style.rcmndtnBcrumbItem} ${style.rcmndtnBcrumbActive}`}>
                Bima Salaah
              </span>
            </nav>
            <div className={style.rcmndtnStats}>
              <div className={style.rcmndtnStatItem}>
                <span className={style.rcmndtnStatLabel}>Must Haves</span>
                <span className={style.rcmndtnStatValue}>{mustHaveCount}</span>
              </div>
              <span className={style.rcmndtnStatDivider} />
              <div className={style.rcmndtnStatItem}>
                <span className={style.rcmndtnStatLabel}>Good to Haves</span>
                <span className={style.rcmndtnStatValue}>{goodToHaveCount}</span>
              </div>
              <span className={style.rcmndtnStatDivider} />
              <div className={style.rcmndtnStatItem}>
                <span className={style.rcmndtnStatLabel}>Total</span>
                <span className={style.rcmndtnStatValue}>{total}</span>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
