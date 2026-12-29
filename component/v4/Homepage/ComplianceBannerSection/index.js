import React from "react";
import Image from "next/image";
import { Container } from "react-bootstrap";
import { NEXT_IMAGE_BASE_URL } from "@/utils";
import style from "./style.module.css";

const TICKER_ITEMS = [
  "Registration No. 901",
  "Registration Code No. IRDAI / DB 985 / 2022",
  "License Category — Direct Broker (General)",
  "ISO/IEC 27001:2002",
  "ISMP CERTIFICATION 2024",
];

function Dot() {
  return (
    <span className={style.dot} aria-hidden="true">
      <img src="/images/v3/marquee-divider.svg" width={12} height={5} alt="" />
    </span>
  );
}

export default function ComplianceBannerSection() {
  return (
    <section className={style.section}>
      {/* ── Content row ── */}
      <Container className="containerNew">
        <div className={style.content}>
          {/* Heading */}
          <h2 className={`is-serif is-serif-48 ${style.heading}`}>
            Your data and policies{" "}
            <em className={`is-serif-i ${style.headingEm}`}>protected at every step.</em>
          </h2>

          {/* Certification badges */}
          <div className={style.badges}>
            <div className={style.badge}>
              <Image
                src={`https://${NEXT_IMAGE_BASE_URL}/2026/common/certifications/iso-icon.png`}
                width={103}
                height={103}
                alt="ISO/IEC 27001 certified"
                className={style.badgeIcon}
                loading="lazy"
              />
              <span className={style.badgeLabel}>ISO Compliance</span>
            </div>

            <div className={style.badge}>
              <Image
                src={`https://${NEXT_IMAGE_BASE_URL}/2026/common/certifications/irdai-icon.png`}
                width={103}
                height={103}
                alt="IRDAI certified broker"
                className={style.badgeIcon}
                loading="lazy"
              />
              <span className={style.badgeLabel}>IRDAI Certified</span>
            </div>
          </div>
        </div>
      </Container>

      {/* ── Marquee ticker ── */}
      <div className={style.ticker} aria-hidden="true">
        <div className={style.tickerTrack}>
          {[...TICKER_ITEMS, ...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
            <span key={i} className={style.tickerItem}>
              {item}
              <Dot />
            </span>
          ))}
        </div>
        <div className={style.tickerTrack} aria-hidden="true">
          {[...TICKER_ITEMS, ...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
            <span key={i} className={style.tickerItem}>
              {item}
              <Dot />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
