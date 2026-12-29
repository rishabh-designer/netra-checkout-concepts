import React, { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { Container } from "react-bootstrap";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper";

import "swiper/css";
import "swiper/css/navigation";

import PageButton from "@/component/v4/Button";
import ProductListModal from "@/component/v4/CommonModal/ProductListModal";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import style from "./style.module.css";

const STATS = [
  {
    id: "speed",
    number: "3×",
    label: "Faster Coverage",
    desc: "Get Insured in Minutes,\nnot days",
  },
  {
    id: "premium",
    number: "2.5×",
    label: "Lower Premium",
    desc: "Pay less for the same\nlevel of protection",
  },
  {
    id: "claims",
    number: "80%",
    label: "Claims Settled",
    desc: "Resolved within 40 days,\nguaranteed",
  },
];

const PRODUCT_CARD_BASE = `https://${NEXT_IMAGE_BASE_URL}/2026/home/products-cards`;

const PRODUCTS = [
  {
    id: "do",
    name: `Director’s & Officer’s\nInsurance`,
    desc: "Protects executives when business decisions lead to lawsuits.",
    icon: `${PRODUCT_CARD_BASE}/do.webp`,
    iconHover: `${PRODUCT_CARD_BASE}/do-hover.webp`,
    alt: "D&O Product Card",
    althover: "Directors & Officers Sitting",
    hoverScale: 2.5,
    hoverDelay: 0.15,
    url: "/directors-and-officers-insurance/",
  },
  {
    id: "wc",
    name: "Workmen’s\nCompensation Insurance",
    desc: "Protects workers when workplace accidents cause injury or death.",
    icon: `${PRODUCT_CARD_BASE}/wc.webp`,
    iconHover: `${PRODUCT_CARD_BASE}/wc-hover.webp`,
    alt: "Workmen's Compensation Product Card",
    althover: "Contruction Worker",
    hoverScale: 2.8,
    hoverDelay: 0.15,
    url: "/workmens-compensation-insurance/",
  },
  {
    id: "cgl",
    name: "Commercial General\nInsurance",
    desc: "Protects businesses when operations cause third-party injury or damage.",
    icon: `${PRODUCT_CARD_BASE}/cgl.webp`,
    iconHover: `${PRODUCT_CARD_BASE}/cgl-hover.webp`,
    alt: "CGL Insurance Card",
    althover: "Commercial General Liability Safety",
    hoverScale: 2.7,
    hoverDelay: 0.15,
    url: "/general-liability-insurance/",
  },
  {
    id: "car",
    name: "Contractor’s All Risk\nInsurance",
    desc: "Protects contractors when construction projects cause damage or injury.",
    icon: `${PRODUCT_CARD_BASE}/car.webp`,
    iconHover: `${PRODUCT_CARD_BASE}/car-hover.webp`,
    alt: "CAR Product Card",
    althover: "Contractors Equipment Safety",
    hoverScale: 2.5,
    hoverDelay: 0.15,
    url: "/contractor-all-risk-policy/",
  },
  {
    id: "ear",
    name: "Erection All Risk\nInsurance",
    desc: "Protects contractors when equipment setup causes damage or injury.",
    icon: `${PRODUCT_CARD_BASE}/ear.webp`,
    iconHover: `${PRODUCT_CARD_BASE}/ear-hover.webp`,
    alt: "EAR Product Card",
    althover: "Solar and Windmill Field",
    hoverScale: 3.5,
    hoverDelay: 0.15,
    url: "/erection-all-risk-insurance/",
  },
  {
    id: "pii",
    name: "Professional Indemnity\nInsurance",
    desc: "Protects professionals if their work causes loss or damage to clients.",
    icon: `${PRODUCT_CARD_BASE}/pii.webp`,
    iconHover: `${PRODUCT_CARD_BASE}/pii-hover.webp`,
    alt: "Professional Indemnity Product Card",
    althover: "Professional Indemnity Safety",
    hoverScale: 2.5,
    hoverDelay: 0.15,
    url: "/professional-indemnity-insurance/",
  },
  {
    id: "cyber",
    name: "Cyber\nInsurance",
    desc: "Protects businesses when cyber threats lead to financial damages.",
    icon: `${PRODUCT_CARD_BASE}/cyber.webp`,
    iconHover: `${PRODUCT_CARD_BASE}/cyber-hover.webp`,
    alt: "Cyber Insurance Product Card",
    althover: "Cyber breach Safety",
    hoverScale: 2.5,
    hoverDelay: 0.15,
    url: "/cyber-insurance/",
  },
  {
    id: "pl",
    name: "Product Liability\nInsurance",
    desc: "Protects businesses when products cause third-party injury or damage.",
    icon: `${PRODUCT_CARD_BASE}/pl.webp`,
    iconHover: `${PRODUCT_CARD_BASE}/pl-hover.webp`,
    alt: "Product Liability Card",
    althover: "Product Safety",
    hoverScale: 2.5,
    hoverDelay: 0.15,
    url: "/product-liability-insurance/",
  },
];

export default function ProductGridSection() {
  const [showProducts, setShowProducts] = useState(false);
  const [prevEl, setPrevEl] = useState(null);
  const [nextEl, setNextEl] = useState(null);
  const observerRef = useRef(null);

  const cardRef = useCallback((node) => {
    if (!node) return;
    if (!observerRef.current) {
      observerRef.current = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            entry.target.classList.toggle(style.cardInView, entry.isIntersecting);
          });
        },
        { threshold: 0.5 }
      );
    }
    observerRef.current.observe(node);
  }, []);

  useEffect(() => () => observerRef.current?.disconnect(), []);

  return (
    <>
      <section className={style.section}>
        <Image
          src={`https://${NEXT_IMAGE_BASE_URL}/2026/common/kozam.webp`}
          width={754}
          height={754}
          alt=""
          aria-hidden="true"
          className={style.kozam}
          loading="lazy"
          fetchPriority="low"
        />

        {/* ── Heading ── */}
        <Container className="containerNew">
          <div className={style.heading}>
            <h2 className={`is-serif is-serif-48 ${style.title}`}>
              25+ business insurance policies,{" "}
              <em className={`is-serif-i ${style.titleEm}`}>for every risk.</em>
            </h2>
            <p className={style.subtitle}>
              From quote to cover in minutes, with zero paperwork.
            </p>
          </div>
        </Container>

        {/* ── Mobile: same card design as desktop (title over image), static 2-col grid — no carousel/scroll/hover animation ── */}
        <Container className={`d-lg-none ${style.mobileGridContainer}`}>
          <div className={style.mobileGrid}>
            {PRODUCTS.map((product) => (
              <Link key={product.id} href={product.url} className={style.mobileCard}>
                <div className={style.mobileCardHead}>
                  <h3 className={`is-serif-i ${style.mobileCardTitle}`}>{product.name}</h3>
                </div>
                <div className={style.mobileCardShapeWrap}>
                  <img
                    src={product.icon}
                    alt={product.alt}
                    aria-hidden="true"
                    className={style.mobileCardIcon}
                    loading="lazy"
                    width="500"
                    height="500"
                  />
                </div>
              </Link>
            ))}
          </div>
        </Container>

        {/* ── Desktop: product card carousel — 4 visible at once ── */}
        <div className={`d-none d-lg-block ${style.carouselWrap}`}>
          <Swiper
            modules={[Navigation]}
            navigation={{ prevEl, nextEl }}
            observer
            observeParents
            watchOverflow
            spaceBetween={24}
            /* Mobile: one card per view, advance one per arrow click.
               Each breakpoint groups slides to match what's visible — clicking
               next on desktop swaps the full 4-card row, not a single card. */
            slidesPerView={1}
            slidesPerGroup={1}
            breakpoints={{
              576: { slidesPerView: 2, slidesPerGroup: 2, spaceBetween: 16 },
              992: { slidesPerView: 3, slidesPerGroup: 3, spaceBetween: 20 },
              1200: { slidesPerView: 4, slidesPerGroup: 4, spaceBetween: 24 },
            }}
            className={style.swiper}
          >
            {PRODUCTS.map((product) => (
              <SwiperSlide key={product.id} className={style.slide}>
              <div ref={cardRef} className={style.slideCard}>
                <Link href={product.url} className={style.card}>
                  <div className={style.cardHead}>
                    <h3 className={`is-serif-i ${style.cardTitle}`}>{product.name}</h3>
                    <p className={style.cardDesc}>{product.desc}</p>
                  </div>
                  <div className={style.cardShapeWrap}>
                    <img
                      src={product.icon}
                      alt={`${product.alt}`}
                      aria-hidden="true"
                      className={style.cardIcon}
                      loading="lazy"
                      width="500"
                      height="500"
                    />
                    <img
                      src={product.iconHover}
                      alt={`${product.althover}`}
                      aria-hidden="true"
                      className={style.cardIconHover}
                      loading="lazy"
                      style={{
                        "--hover-scale": product.hoverScale ?? 2.5,
                        "--hover-delay": `${product.hoverDelay ?? 0}s`,
                      }}
                    />
                  </div>
                </Link>
              </div>
              </SwiperSlide>
            ))}
          </Swiper>

          <button
            ref={setPrevEl}
            type="button"
            aria-label="Previous products"
            className={`${style.navBtn} ${style.navPrev}`}
          >
            <ChevronLeft />
          </button>
          <button
            ref={setNextEl}
            type="button"
            aria-label="Next products"
            className={`${style.navBtn} ${style.navNext}`}
          >
            <ChevronRight />
          </button>
        </div>

        {/* ── CTA button ── */}
        <div className={style.cta}>
          <PageButton
            label="View All Products"
            variant="secondary"
            onClick={() => setShowProducts(true)}
          />
        </div>
      </section>

      {/* ── Outcomes section ── */}
      <section className={style.outcomes}>
        <img
          src="/images/v4/outcomes-bg.svg"
          alt=""
          aria-hidden="true"
          className={style.outcomesDecor}
        />
        <Container className="containerNew">
          <div className={style.outcomesInner}>
            <h2 className={`is-serif is-serif-48 ${style.outcomesTitle}`}>
              The business insurance Indian businesses{" "}
              <em className={`is-serif-i ${style.outcomesEm}`}>always deserved.</em>
            </h2>

            <div className={style.statsRow}>
              {STATS.map((stat) => (
                <div key={stat.id} className={style.statItem}>
                  <span className={`is-serif-i ${style.statNumber}`}>{stat.number}</span>
                  <hr className={style.statDivider} />
                  <div className={style.statText}>
                    <strong className={style.statLabel}>{stat.label}</strong>
                    <p className={style.statDesc}>
                      {stat.desc.split("\n").map((line, i) => (
                        <React.Fragment key={i}>{line}{i === 0 && <br />}</React.Fragment>
                      ))}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <ProductListModal
        show={showProducts}
        handleClose={() => setShowProducts(false)}
      />
    </>
  );
}

function ChevronLeft() {
  return (
    <svg width="20" height="20" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M10 3L5 8L10 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ChevronRight() {
  return (
    <svg width="20" height="20" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M6 3L11 8L6 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
