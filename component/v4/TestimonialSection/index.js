import React, { useRef, useState, useEffect, useMemo, forwardRef } from "react";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay, Pagination } from "swiper";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

import { Container } from "react-bootstrap";

import OrangePillDivider from "@/component/v4/OrangePillDivider";
import style from "./style.module.css";


const TestimonialSection = forwardRef(({ isSmall = false, customClass, ...props }, ref) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const swiperRef = useRef(null);
  const paginationRef = useRef(null);
  const [isSwiperReady, setSwiperReady] = useState(false);

  useEffect(() => {
    setSwiperReady(true);
  }, []);

  const swiperSettings = useMemo(
    () => ({
      modules: [Navigation, Autoplay, Pagination],
      spaceBetween: 60,
      loop: true,
      speed: 1500,
      autoplay: {
        delay: 5000,
        disableOnInteraction: false,
      },
      breakpoints: {
        320: { slidesPerView: 1 },
      },
      pagination: {
        clickable: true,
        el: paginationRef.current,
      },
      onBeforeInit: (swiper) => {
        swiperRef.current = swiper;
        if (paginationRef.current) {
          swiper.params.pagination.el = paginationRef.current;
        }
      },
      onSwiper: (swiper) => {
        swiperRef.current = swiper;
      },
      onSlideChange: (swiper) => {
        setActiveIndex(swiper.realIndex);
      },
    }),
    []
  );

  const clientReviews = [
    {
      id: "CR1",
      brand: "Comet",
      quote: `We can always trust BimaKavach to bring in the <em style="font-style:italic;color:#FF7700">best solutions for our requirements.</em> They have also been that one partner that has been super accessible. It's been great working with BimaKavach.`,
      img: `/v4/testimonials/superyou_photo_new.png`,
      mobileImg: `/v4/testimonials/testimonial-mobile-comet.png`,
      chipImg: `/v4/testimonials/avatar_comet.png`,
    },
    {
      id: "CR2",
      brand: "Wrogn",
      quote: `We always wanted a <em style="font-style:italic;color:#1458D2">strong partner</em> when it comes to insurance because we were super focused on building ground up. Glad we chose BimaKavach.`,
      img: `/v4/testimonials/testimonial_2.png`,
      mobileImg: `/v4/testimonials/testimonial-mobile-wrogn.png`,
      chipImg: `/v4/testimonials/avatar_wrogn.png`,
    },
    {
      id: "CR3",
      brand: "Mokobara",
      quote: `When your product is in transit across the country every day, insurance stops being a checkbox. BimaKavach  <em style="font-style:italic;color:#007B00">understood our requirements from day one </em> and now we always know exactly where things stand.`,
      img: `/v4/testimonials/testimonial_3.png`,
      mobileImg: `/v4/testimonials/testimonial-mobile-mokobara.png`,
      icon: `/v4/testimonials/avatar_mokobara.png`,
      bgColor: "#EF1400",
    },
  ];

  const goToSlide = (idx) => {
    if (swiperRef.current) {
      swiperRef.current.slideToLoop(idx);
    }
  };

  if (isSmall) {
    return (
      <section className={`${style.small} ${customClass || ""}`} ref={ref}>
        <div className={`cmnSctnSldr1 fade-in ${style.cstmrRvwSldr}`}>
          {isSwiperReady && (
            <Swiper {...swiperSettings}>
              {clientReviews.map((item, index) => (
                <SwiperSlide key={`${item.id}-${index}`}>
                  <div className={style.tstmnlSlideItem}>
                    <SmallReviewSlide item={item} />
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          )}
          <div ref={paginationRef} className="swiperPagination" />
        </div>
      </section>
    );
  }

  return (
    <section className={`${style.sectionContainer} ${customClass || ""}`} ref={ref}>
      <Container className="containerNew">
        {/* Heading */}
        <div className={style.tstmnlHdng}>
          <h2 className={`is-serif is-serif-48 ${style.headingText}`}>
            <em className={`is-serif-i ${style.headingAccent}`}>India&apos;s builders</em>{" "}
            trust BimaKavach.
          </h2>
        </div>

        <OrangePillDivider className={style.topDivider} />

        <div className={`fade-in ${style.cstmrRvwSldr}`}>
          {isSwiperReady && (
            <Swiper {...swiperSettings}>
              {clientReviews.map((item, index) => (
                <SwiperSlide key={`${item.id}-${index}`}>
                  <ReviewSlide item={item} />
                </SwiperSlide>
              ))}
            </Swiper>
          )}
        </div>

        <div className={`fade-in ${style.brandChipRow}`}>
          {clientReviews.map((item, index) => {
            const isActive = activeIndex === index;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => goToSlide(index)}
                className={`${style.brandChip} ${isActive ? style.brandChipActive : ""}`}
                aria-label={`Show testimonial from ${item.brand}`}
              >
                <span className={`font16-m ${style.brandChipLabel}`}>
                  {item.brand}
                </span>
                <span className={style.brandChipAvatars}>
                  {item.chipImg && (
                    <span className={style.brandChipAvatar}>
                      <Image
                        src={item.chipImg}
                        width={20}
                        height={20}
                        alt={item.brand}
                        loading="lazy"
                        fetchPriority="low"
                      />
                    </span>
                  )}
                  {item.icon && (
                    <span
                      className={style.brandChipAvatar}
                      style={item.bgColor ? { background: item.bgColor } : undefined}
                    >
                      <Image
                        src={item.icon}
                        width={20}
                        height={20}
                        alt={item.brand}
                        loading="lazy"
                        fetchPriority="low"
                      />
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {/* Mobile-only nav: prev | active brand chip | next */}
        <div className={`fade-in ${style.mobileNav}`}>
          {clientReviews.length > 1 && (
            <button
              type="button"
              className={style.navBtn}
              onClick={() => swiperRef.current?.slidePrev()}
              aria-label="Previous testimonial"
            >
              <ChevronLeft />
            </button>
          )}

          {clientReviews[activeIndex] && (
            <span className={`${style.brandChip} ${style.brandChipActive} ${style.brandChipStatic}`}>
              <span className={`font16-m ${style.brandChipLabel}`}>
                {clientReviews[activeIndex].brand}
              </span>
              <span className={style.brandChipAvatars}>
                {clientReviews[activeIndex].chipImg && (
                  <span className={style.brandChipAvatar}>
                    <Image
                      src={clientReviews[activeIndex].chipImg}
                      width={20}
                      height={20}
                      alt={clientReviews[activeIndex].brand}
                      loading="lazy"
                      fetchPriority="low"
                    />
                  </span>
                )}
                   {clientReviews[activeIndex].icon && (
                    <span
                      className={style.brandChipAvatar}
                      style={clientReviews[activeIndex].bgColor ? { background: clientReviews[activeIndex].bgColor } : undefined}
                    >
                      <Image
                        src={clientReviews[activeIndex].icon}
                        width={20}
                        height={20}
                        alt={clientReviews[activeIndex].brand}
                        loading="lazy"
                        fetchPriority="low"
                      />
                    </span>
                  )}
              </span>
            </span>
          )}

          {clientReviews.length > 1 && (
            <button
              type="button"
              className={style.navBtn}
              onClick={() => swiperRef.current?.slideNext()}
              aria-label="Next testimonial"
            >
              <ChevronRight />
            </button>
          )}
        </div>
      </Container>
    </section>
  );
});

function ReviewSlide({ item }) {
  return (
    <div
      className={style.cstmrRvwCard}
      style={{
        backgroundImage: `url(${item.img})`,
        "--mobile-bg": item.mobileImg ? `url(${item.mobileImg})` : `url(${item.img})`,
      }}
    >
      <div className={style.cardInner}>
        <div className={style.cardTextCol}>
          <p
            className={style.quoteText}
            dangerouslySetInnerHTML={{ __html: item.quote }}
          />
        </div>
      </div>
    </div>
  );
}

function SmallReviewSlide({ item }) {
  return (
    <div className={style.smallReviewWrap}>
      <p
        className="font16-m text-secondaryLight"
        dangerouslySetInnerHTML={{ __html: item.quote }}
      />
      <div className={style.smallReviewAuthor}>
        {item.chipImg && (
          <Image
            src={item.chipImg}
            width={32}
            height={32}
            alt={item.brand}
            className={style.smallReviewAvatar}
            loading="lazy"
            fetchPriority="low"
          />
        )}
        <div>
          <p className="font16-eb text-black-regular m-0">{item.brand}</p>
        </div>
      </div>
    </div>
  );
}

function ChevronLeft() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M10 3L5 8L10 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ChevronRight() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M6 3L11 8L6 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

TestimonialSection.displayName = "TestimonialSection";

export default TestimonialSection;
