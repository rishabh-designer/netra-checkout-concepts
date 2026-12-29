import React, { useRef, useState, useEffect, useMemo, forwardRef } from "react";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";
import { Swiper, SwiperSlide, useSwiperSlide } from "swiper/react";
import { Navigation, Autoplay, Pagination } from "swiper";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

import SwiperArrowLeft from "@/component/v4/Icons/SwiperArrowLeft";
import SwiperArrowRight from "@/component/v4/Icons/SwiperArrowRight";

import style from "./style.module.css";

const NewsSliderCard = forwardRef(({ customClass, ...props }, ref) => {
  const [activeIndex, setActiveIndex] = useState(0);

  const prevRef = useRef(null);
  const nextRef = useRef(null);
  const [isSwiperReady, setSwiperReady] = useState(false);

  useEffect(() => {
    setSwiperReady(true);
  }, []);

  const paginationRef = useRef(null);

  const swiperSettings = useMemo(
    () => ({
      modules: [Navigation, Autoplay, Pagination],
      spaceBetween: 60,
      loop: true,
      speed: 1500,
      autoplay: {
        delay: 3000,
        disableOnInteraction: false,
      },
      breakpoints: {
        320: { slidesPerView: 1 },
      },
      navigation: {
        prevEl: prevRef.current,
        nextEl: nextRef.current,
      },
      pagination: {
        clickable: true,
        el: paginationRef.current,
      },
      onBeforeInit: (swiper) => {
        swiper.params.pagination.el = paginationRef.current;
        swiper.params.navigation.prevEl = prevRef.current;
        swiper.params.navigation.nextEl = nextRef.current;
      },
      onSlideChange: (swiper) => {
        setActiveIndex(swiper.realIndex);
      },
    }),
    []
  );

  const newsUpdate = [
    {
      id: "NU1",
      logo: `https://${NEXT_IMAGE_BASE_URL}/v4/news/theEconomicTimesLogo.webp`,
      img: `https://${NEXT_IMAGE_BASE_URL}/v4/news/newsImg1.webp`,
      description: `Protecting Progress: The Critical Role of Business Insurance for MSMEs`,
      date: "Aug 17",
      time: "08:00 AM"
    },
    {
      id: "NU2",
      logo: `https://${NEXT_IMAGE_BASE_URL}/v4/news/theEconomicTimesLogo.webp`,
      img: `https://${NEXT_IMAGE_BASE_URL}/v4/news/newsImg2.webp`,
      description: `Why a tailored insurance strategy is important for MSME to tackle...`,
      date: "Aug 17",
      time: "08:00 AM"
    },
    {
      id: "NU3",
      logo: `https://${NEXT_IMAGE_BASE_URL}/v4/news/theEconomicTimesLogo.webp`,
      img: `https://${NEXT_IMAGE_BASE_URL}/v4/news/newsImg3.webp`,
      description: `For SMBs, insurance can play a crucial role in ensuring business continuity...`,
      date: "Aug 17",
      time: "08:00 AM"
    },
  ];

  const realActiveIndex = activeIndex % newsUpdate.length;
  const activeNews = newsUpdate[realActiveIndex];

  return (
    <div className={`cmnSctnSldr1 ${style.newsSldrCol} ${customClass}`}>
      <div className={style.newsSlideLogo}>
        <i>
          <Image
            src={`https://${NEXT_IMAGE_BASE_URL}/v4/news/theEconomicTimesLogo.webp`}
            width={180}
            height={25}
            alt="The Economic Times"
            loading="lazy"
            fetchPriority="low"
          />
        </i>
      </div>
      {isSwiperReady && (
        <Swiper {...swiperSettings}>
          {newsUpdate.map((item, index) => (
            <SwiperSlide key={`${item.id}-${index}`}>
              <div className={`${style.newsSlideItem}`}>
                <NewsSlide item={item} />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      )}
      {/* Navigation */}
      <div className={`${style.swiperNavigation}`}>
        <button ref={prevRef} className="swiperPrevBtn" aria-label="Previous slide">
          <SwiperArrowLeft />
        </button>
        <button ref={nextRef} className="swiperNextBtn" aria-label="Next slide">
          <SwiperArrowRight />
        </button>
      </div>
      {/* Pagination */}
      <div ref={paginationRef} className={`swiperPagination ${style.swiperPagination}`}></div>
    </div>
  );
});

function NewsSlide({ item }) {
  const swiperSlide = useSwiperSlide();
  return (
    <div className={`${style.newsSlideInfo} ${swiperSlide.isActive ? style.newsSlideInfoActive : ""}`}>
      <h5
        className="font12-b text-secondary"
        dangerouslySetInnerHTML={{ __html: item.description }}
      ></h5>
      <div className={style.newsSlideImg}>
        <i>
          <Image
            src={item.img}
            width={200}
            height={112}
            alt={item.description}
            loading="lazy"
            fetchPriority="low"
          />
        </i>
      </div>
      <p className="font10-m text-secondaryLight">Updated On: {item.date} at {item.time} IST</p>
    </div>
  );
}

function NewsSlideLogo({ item, isOutside = false }) {
  const swiperSlide = useSwiperSlide?.();
  const isActive = isOutside || swiperSlide?.isActive;

  const [show, setShow] = useState(false);

  useEffect(() => {
    if (isActive) {
      setShow(false);
      const timer = setTimeout(() => setShow(true), 10); // re-trigger transition
      return () => clearTimeout(timer);
    }
  }, [item.id, isActive]); // Re-run when active slide changes

  return (
    <div className={`${style.newsSlideLogo} ${show ? style.newsSlideLogoActive : ""}`}>
      <i>
        <Image
          src={item.logo}
          width={180}
          height={25}
          alt={item.name}
          loading="lazy"
          fetchPriority="low"
        />
      </i>
    </div>
  );
}

NewsSliderCard.displayName = "NewsSliderCard";

export default NewsSliderCard;
