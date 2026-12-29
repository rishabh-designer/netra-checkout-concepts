import React, { useState, useEffect } from "react";
import Image from "next/image";
import { Container } from "react-bootstrap";
import { NEXT_IMAGE_BASE_URL } from "@/utils";
import style from "./style.module.css";

const INTERVAL = 4000;

const FEATURES = [
  {
    id: "policy",
    title: "Policy Management",
    desc: "All your policies in one place.",
    icon: '/images/v4/home/PolicyIcon.svg',
    slide: `https://${NEXT_IMAGE_BASE_URL}/2026/home/dashboard/dashboard-policy.webp`,
  },
  {
    id: "claims",
    title: "Claims Management",
    desc: "File and track claims to settlement.",
    icon: '/images/v4/home/ClaimsIcon.svg',
    slide: `https://${NEXT_IMAGE_BASE_URL}/2026/home/dashboard/dashboard-claims.webp`,
  },
  {
    id: "endorsement",
    title: "Endorsement Management",
    desc: "Update any policy in minutes.",
    icon: '/images/v4/home/EndorsementIcon.svg',
    slide: `https://${NEXT_IMAGE_BASE_URL}/2026/home/dashboard/dashboard-endorsement.webp`,
  },
  {
    id: "location",
    title: "Location Manager",
    desc: "Manage cover across every location.",
    icon: '/images/v4/home/LocationIcon.svg',
    slide: `https://${NEXT_IMAGE_BASE_URL}/2026/home/dashboard/dashboard-location.webp`,
  },
  {
    id: "marine",
    title: "Marine Declaration",
    desc: "Declare shipments as they move.",
    icon: '/images/v4/home/MarineIcon.svg',
    slide: `https://${NEXT_IMAGE_BASE_URL}/2026/home/dashboard/dashboard-marine.webp`,
  },
];

export default function PolicyPlatformSection() {
  const [active, setActive] = useState(0);
  const [timerKey, setTimerKey] = useState(0);

  const handleSelect = (i) => {
    setActive(i);
    setTimerKey((k) => k + 1);
  };

  useEffect(() => {
    const id = setInterval(() => {
      setActive((prev) => (prev + 1) % FEATURES.length);
    }, INTERVAL);
    return () => clearInterval(id);
  }, [timerKey]);

  return (
    <section className={style.section}>
      {/* Heading stays inside container */}
      <Container className="containerNew">
        <div className={style.heading}>
          <h2 className={`is-serif is-serif-48 ${style.title}`}>
            One place to manage{" "}
            <em className={`is-serif-i ${style.titleEm}`}>every policy.</em>
          </h2>
          <p className={style.subtitle}>
            Claims, endorsements, locations, and documents, all managed from a single dashboard.
          </p>
        </div>
      </Container>

      {/* Desktop: animated showcase (cards left, dashboard right) */}
      <div className={style.showcase}>

        {/* ── Feature cards ── */}
        <div className={style.cardsCol}>
          <div className={style.cards}>
            {FEATURES.map((f, i) => {
              const isActive = i === active;
              return (
                <button
                  key={f.id}
                  className={`${style.card} ${isActive ? style.cardActive : style.cardInactive}`}
                  onClick={() => handleSelect(i)}
                >
                  <div className={style.cardHeader}>
                    <span className={style.cardIcon}>
                      <Image src={f.icon} alt={f.title} width={42} height={42} />
                    </span>
                    {/* Active-card progress: SVG slides along a 100px line */}
                    {isActive && (
                      <span className={style.activeTrack} aria-hidden="true">
                        <span
                          key={`${active}-${timerKey}`}
                          className={style.activeSlider}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="6" viewBox="0 0 16 6" fill="none">
                            <path fillRule="evenodd" clipRule="evenodd" d="M3.11124 2.29245C3.43949 2.29245 3.70558 2.02636 3.70558 1.69811C3.70558 1.36987 3.97168 1.10377 4.29993 1.10377H5.59274C5.89753 1.10377 6.14462 0.856685 6.14462 0.551887C6.14462 0.247089 6.39172 0 6.69652 0H9.07707C9.38187 0 9.62897 0.247089 9.62897 0.551887C9.62897 0.856685 9.87606 1.10377 10.1809 1.10377H11.7524C12.0806 1.10377 12.3467 1.36987 12.3467 1.69811C12.3467 2.02636 12.6128 2.29245 12.9411 2.29245H14.566C14.9568 2.29245 15.2736 2.60923 15.2736 3C15.2736 3.39077 14.9568 3.70755 14.566 3.70755H12.9411C12.6128 3.70755 12.3467 3.97364 12.3467 4.30189C12.3467 4.63013 12.0806 4.89623 11.7524 4.89623H10.1808C9.87605 4.89623 9.62897 5.14331 9.62897 5.44811C9.62897 5.75291 9.38187 6 9.07707 6H6.69652C6.39172 6 6.14462 5.75291 6.14462 5.44811C6.14462 5.14331 5.89753 4.89623 5.59274 4.89623H4.29993C3.97168 4.89623 3.70558 4.63013 3.70558 4.30189C3.70558 3.97364 3.43949 3.70755 3.11124 3.70755H0.707547C0.31678 3.70755 0 3.39077 0 3C0 2.60923 0.31678 2.29245 0.707547 2.29245H3.11124ZM6.49306 2.98607C6.49306 3.32201 6.7654 3.59434 7.10133 3.59434H8.74194C9.07788 3.59434 9.35022 3.32201 9.35022 2.98607C9.35022 2.65013 9.07788 2.3778 8.74194 2.3778H7.10133C6.7654 2.3778 6.49306 2.65013 6.49306 2.98607Z" fill="#4100CF"/>
                          </svg>
                        </span>
                      </span>
                    )}
                  </div>

                  <div className={style.cardBody}>
                    <strong className={style.cardTitle}>{f.title}</strong>
                    <span className={`${style.cardDesc} ${isActive ? style.cardDescVisible : ""}`}>
                      <span className={style.cardDescInner}>{f.desc}</span>
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Dashboard image ── */}
        <div className={style.dashboard}>
          {FEATURES.map((f, i) => (
            <div
              key={f.id}
              className={`${style.slide} ${i === active ? style.slideActive : ""}`}
              aria-hidden={i !== active}
            >
              <Image
                src={f.slide}
                alt={`${f.title} dashboard`}
                fill
                sizes="(max-width: 991px) 100vw, 60vw"
                className={style.slideImg}
                loading={i === 0 ? "eager" : "lazy"}
                priority={i === 0}
              />
            </div>
          ))}
        </div>

      </div>

      {/* Mobile: single unified card — image on top, icon + title/desc below (Figma 4461:70300) */}
      <div className={style.mobileStack}>
        {FEATURES.map((f) => (
          <div key={f.id} className={style.mobileCard}>
            <Image
              src="/images/v4/common/header-gradient.webp"
              alt=""
              aria-hidden="true"
              width={351}
              height={100}
              className={style.mobileCardGradient}
              loading="lazy"
            />
            <div className={style.mobileMedia}>
              <Image
                src={f.slide}
                alt={`${f.title} dashboard`}
                width={1718}
                height={1500}
                className={style.mobileMediaImg}
                loading="lazy"
              />
            </div>
            <div className={style.mobileCardBody}>
              <span className={style.cardIcon}>
                <Image src={f.icon} alt={f.title} width={42} height={42} />
              </span>
              <div className={style.cardBody}>
                <strong className={style.cardTitle}>{f.title}</strong>
                <span className={style.cardDesc}>{f.desc}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
