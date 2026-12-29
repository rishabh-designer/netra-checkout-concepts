import React, { useState } from "react";
import Image from "next/image";
import { Container } from "react-bootstrap";
import PageButton from "@/component/v4/Button";
import BimaNetraLeadModal from "@/component/v4/Modal/BimaNetraLeadModal";
import { NEXT_IMAGE_BASE_URL } from "@/utils";
import { trackLiabilityAssessmentCtaClicked } from "@/utils/analytics/mixpanel";
import style from "./style.module.css";

const FEATURE_ITEMS = [
  "Instant Cyber Risk Report",
  "Actionable Posture Insights",
];

export default function BimaNetraBannerSection() {
  const [showLeadModal, setShowLeadModal] = useState(false);

  const handleStartAssessment = () => {
    trackLiabilityAssessmentCtaClicked({
      "Flow Source": "Product Page",
      "CTA Name": "Start Your Assessment",
    });
    setShowLeadModal(true);
  };

  return (
    <section className={style.section}>
      <Container className="containerNew">
        <div
          className={style.banner}
          style={{
            "--bg-desktop": `url(https://${NEXT_IMAGE_BASE_URL}/2026/bima-netra/background.png)`,
            "--bg-mobile": `url(https://${NEXT_IMAGE_BASE_URL}/2026/bima-netra/mobile.png)`,
          }}
        >
          <div className={style.content}>
            <div className={style.top}>
              <div className={style.stack}>
                <p className={style.tagline}>Exclusive Cyber Risk Assessment</p>
                <h2 className={`is-serif-i is-serif-64 ${style.brand}`}>Bima Netra</h2>
              </div>

              <span className={style.divider} aria-hidden="true" />

              <ul className={style.featureList}>
                {FEATURE_ITEMS.map((item) => (
                  <li key={item} className={style.featureItem}>
                    <Image
                      src="/images/bima-netra/icon-ticker-success.svg"
                      alt=""
                      width={12}
                      height={12}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <PageButton
              label="Start Your Assessment"
              variant="violet"
              onClick={handleStartAssessment}
              className={style.cta}
            />
          </div>

        </div>
      </Container>

      <BimaNetraLeadModal
        show={showLeadModal}
        handleClose={() => setShowLeadModal(false)}
      />
    </section>
  );
}
