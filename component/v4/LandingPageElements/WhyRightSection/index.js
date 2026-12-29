import React, { useRef } from "react";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper";
import "swiper/css";
import "swiper/css/navigation";

import { Container } from "react-bootstrap";

import OrangePillDivider from "@/component/v4/OrangePillDivider";
import style from "./style.module.css";

const CARDS = [
  {
    title: "Dedicated Relationship\nManager",
    description: "One expert who supports you end-to-end.",
    img: "/images/v4/lp/whyRight/visual-dedicated-rm.png",
  },
  {
    title: "Easy Claims\nProcess",
    description: "Regulated for trust and transparency.",
    img: "/images/v4/lp/whyRight/visual-easy-claims.png",
  },
  {
    title: "Quotes in\nSeconds",
    description: "Instant and accurate insurance quotes.",
    img: "/images/v4/lp/whyRight/visual-quotes.png",
  },
  {
    title: "Certified by\nIRDAI",
    description: "Regulated for trust and transparency.",
    img: "/images/v4/lp/whyRight/visual-irdai.png",
  },
];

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

export default function WhyRightSection() {
  const prevRef = useRef(null);
  const nextRef = useRef(null);

  return (
    <section className={style.sectionContainer}>
      <Container className="containerNew">
        <div className={style.heading}>
          <h2 className={`is-serif ${style.headingTitle}`}>
            Why BimaKavach is the{" "}
            <em className={style.headingItalic}>Right Choice</em>
          </h2>
          <OrangePillDivider className={style.divider} />
        </div>
      </Container>

      <div className={style.carouselWrap}>
        {/* Buttons before Swiper so refs are set when onBeforeInit fires */}
        <button
          ref={prevRef}
          type="button"
          aria-label="Previous"
          className={`${style.navBtn} ${style.navPrev}`}
        >
          <ChevronLeft />
        </button>
        <button
          ref={nextRef}
          type="button"
          aria-label="Next"
          className={`${style.navBtn} ${style.navNext}`}
        >
          <ChevronRight />
        </button>

        <Swiper
          modules={[Navigation]}
          navigation={{ prevEl: prevRef.current, nextEl: nextRef.current }}
          onBeforeInit={(swiper) => {
            swiper.params.navigation.prevEl = prevRef.current;
            swiper.params.navigation.nextEl = nextRef.current;
          }}
          speed={600}
          slidesPerView={1}
          slidesPerGroup={1}
          spaceBetween={16}
          breakpoints={{
            576:  { slidesPerView: 2, slidesPerGroup: 1, spaceBetween: 20 },
            768:  { slidesPerView: 3,   slidesPerGroup: 2, spaceBetween: 24 },
            992:  { slidesPerView: 2,   slidesPerGroup: 3, spaceBetween: 24 },
            1200: { slidesPerView: 2.5,   slidesPerGroup: 2, spaceBetween: 28 },
            1400: { slidesPerView: 2.5,   slidesPerGroup: 3, spaceBetween: 32 },
          }}
          className={style.swiper}
        >
          {CARDS.map((card, i) => (
            <SwiperSlide key={i} className={style.slide}>
              <div className={style.card}>
                <div className={style.cardMedia}>
                  <Image
                    src={card.img}
                    width={825}
                    height={485}
                    alt={card.title}
                    loading="lazy"
                    className={style.cardImg}
                  />
                </div>
                <div className={style.cardLabel}>
                  <h3 className={style.cardTitle}>{card.title}</h3>
                  <p className={style.cardDesc}>{card.description}</p>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
}
