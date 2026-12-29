import React, { useRef, useState, useEffect, useMemo } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay } from "swiper";
import "swiper/css";
import "swiper/css/navigation";

import { Container } from "react-bootstrap";

import BimaInsightCard from "@/component/v3/ProductElements/BimaInsightSection/BimaInsightCard";

import style from "./style.module.css";

export default function BimaInsightSection({ blogTitle, blogList = [], popularBlogs = [] }) {
  const [isRecentArticlesActive, setRecentArticlesActive] = useState(true);
  const prevRef = useRef(null);
  const nextRef = useRef(null);
  const [isSwiperReady, setSwiperReady] = useState(false);

  useEffect(() => {
    setSwiperReady(true);
  }, []);

  const swiperSettings = useMemo(() => ({
    modules: [Navigation, Autoplay],
    spaceBetween: 40,
    loop: true,
    speed: 1500,
    autoplay: {
      delay: 3000,
      disableOnInteraction: false,
    },
    breakpoints: {
      1399: { slidesPerView: 3, spaceBetween: 40 },
      1200: { slidesPerView: 2.5, spaceBetween: 32 },
      992: { slidesPerView: 2.5, spaceBetween: 28 },
      768: { slidesPerView: 2, spaceBetween: 24 },
      576: { slidesPerView: 1.2, spaceBetween: 20 },
      320: { slidesPerView: 1.1, spaceBetween: 12 },
    },
    navigation: {
      prevEl: prevRef.current,
      nextEl: nextRef.current,
    },
    onBeforeInit: (swiper) => {
      swiper.params.navigation.prevEl = prevRef.current;
      swiper.params.navigation.nextEl = nextRef.current;
    }
  }), [isRecentArticlesActive]);

  const activeList = isRecentArticlesActive ? blogList : popularBlogs;

  return (
    <section className={style.blogBlock}>
        {/* <div className={style.blogTopDivider}>
          <span className={style.blogTopDividerDot} />
        </div> */}

        <div className={style.blogHeader}>
          <h2 className={`is-serif ${style.blogHeading}`}>
            <span className={`is-serif-i ${style.blogHeadingAccent}`}>Learn More About</span>
            <br />
            {blogTitle ? blogTitle : "BimaKavach"}
          </h2>

          <div className={style.blogTabNav}>
            <button
              type="button"
              className={`font14-m ${style.blogTab} ${isRecentArticlesActive ? style.blogTabActive : ""}`}
              onClick={() => setRecentArticlesActive(true)}
            >
              Recent Articles
            </button>
            {popularBlogs?.length > 0 && (
              <>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="12"
                  height="5"
                  viewBox="0 0 12 5"
                  fill="none"
                  aria-hidden="true"
                  className={style.blogTabSeparator}
                >
                  <path fillRule="evenodd" clipRule="evenodd" d="M2.12102 1.86351C2.38764 1.86351 2.60377 1.64737 2.60377 1.38075C2.60377 1.11413 2.81991 0.897989 3.08653 0.897989L4.13663 0.897989C4.38421 0.897989 4.58491 0.697289 4.58491 0.449713C4.58491 0.202137 4.78561 0.00143671 5.03318 0.00143671H6.96682C7.21439 0.00143671 7.41509 0.202137 7.41509 0.449713C7.41509 0.697289 7.61579 0.897989 7.86337 0.897989H9.13988C9.4065 0.897989 9.62264 1.11413 9.62264 1.38075C9.62264 1.64737 9.83878 1.86351 10.1054 1.86351L11.4253 1.86351C11.7427 1.86351 12 2.12081 12 2.43822C12 2.75562 11.7427 3.01293 11.4253 3.01293H10.1054C9.83878 3.01293 9.62264 3.22907 9.62264 3.49569C9.62264 3.76231 9.4065 3.97845 9.13988 3.97845H7.86337C7.61579 3.97845 7.41509 4.17915 7.41509 4.42672C7.41509 4.6743 7.21439 4.875 6.96682 4.875H5.03318C4.78561 4.875 4.58491 4.6743 4.58491 4.42672C4.58491 4.17915 4.38421 3.97845 4.13663 3.97845H3.08653C2.81991 3.97845 2.60377 3.76231 2.60377 3.49569C2.60377 3.22907 2.38764 3.01293 2.12102 3.01293H0.574713C0.257307 3.01293 0 2.75562 0 2.43822C0 2.12081 0.257308 1.86351 0.574713 1.86351H2.12102ZM4.86792 2.4269C4.86792 2.69977 5.08913 2.92098 5.362 2.92098L6.69461 2.92098C6.96748 2.92098 7.18868 2.69977 7.18868 2.4269C7.18868 2.15403 6.96748 1.93283 6.69461 1.93283H5.362C5.08913 1.93283 4.86792 2.15403 4.86792 2.4269Z" fill="#1C1D1F" />
                </svg>
                <button
                  type="button"
                  className={`font14-m ${style.blogTab} ${!isRecentArticlesActive ? style.blogTabActive : ""}`}
                  onClick={() => setRecentArticlesActive(false)}
                >
                  Popular Articles
                </button>
              </>
            )}
          </div>
        </div>

      <div className={`cmnSctnSldr ${style.blogSldr}`}>
        {isSwiperReady && (
          <Swiper {...swiperSettings} key={isRecentArticlesActive ? "recent" : "popular"}>
            {[...activeList, ...activeList].map((item, index) => (
              <SwiperSlide key={index}>
                <BimaInsightCard
                  imgSrc={item.imgSrc}
                  title={item.title}
                  description={item.description}
                  date={item.date}
                  readTime={item.readTime}
                  author={item.author}
                  url={item.url}
                />
              </SwiperSlide>
            ))}
          </Swiper>
        )}
      </div>

        <div className={style.blogPagination}>
          <div className={style.blogPaginationBtns}>
            <button
              ref={prevRef}
              type="button"
              className={style.blogPaginationBtn}
              aria-label="Previous slide"
            >
              <ChevronLeftIcon />
            </button>
            <button
              ref={nextRef}
              type="button"
              className={style.blogPaginationBtn}
              aria-label="Next slide"
            >
              <ChevronRightIcon />
            </button>
          </div>
        </div>
    </section>
  );
}

const ChevronLeftIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M10 4L6 8L10 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ChevronRightIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M6 4L10 8L6 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
