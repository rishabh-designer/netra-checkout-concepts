import React from "react";
import { NEXT_IMAGE_BASE_URL } from "@/utils";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Scrollbar, Autoplay } from "swiper";
import "swiper/css";

import { Container } from "react-bootstrap";

import SectionHeading from "@/component/v3/SectionHeader";
import WhoCard from "@/component/v3/ProductElements/WhoCard";

import style from "./style.module.css";

export default function WhoNeedSection({ heading, whoCard }) {
  const repeatedWhoCards = Array.from(
    { length: 30 },
    (_, index) => whoCard[index % whoCard.length]
  );
  return (
    <section className={style.whoNeedBlock}>
      <Container className={style.whoNeedContainer}>
        <SectionHeading heading={heading} size="medium" />
        <div className={style.whoNeedInner}>
          <div className={`d-none d-md-block ${style.whoNeedCntntSldr}`}>
            <Swiper
              modules={[Navigation, Pagination, Scrollbar, Autoplay]}
              navigation={false}
              spaceBetween={24}
              className={`smoothSwiper`}
              infinite="true"
              loop="true"
              speed={4500}
              autoplay={{
                delay: 0,
                disableOnInteraction: false,
              }}
              breakpoints={{
                1399: {
                  slidesPerView: 4,
                },
                1200: {
                  slidesPerView: 4,
                },
                992: {
                  slidesPerView: 3,
                },
                768: {
                  slidesPerView: 2,
                },
                576: {
                  slidesPerView: 1.2,
                },
                320: {
                  slidesPerView: 1.2,
                },
              }}
            >
              {repeatedWhoCards.map((item) => (
                <SwiperSlide key={item.title}>
                  <WhoCard
                    imgSrc={item.imgSrc}
                    title={item.title}
                    annualTurnover={item.annualTurnover}
                  />
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
          <div className={`d-md-none ${style.whoNeedCntntSldr}`}>
            <Swiper
              modules={[Navigation, Pagination, Scrollbar, Autoplay]}
              navigation={false}
              spaceBetween={24}
              className={`smoothSwiper`}
              infinite="true"
              loop="true"
              centeredSlides="true"
              speed={4500}
              autoplay={{
                delay: 0,
                disableOnInteraction: false,
              }}
              breakpoints={{
                1399: {
                  slidesPerView: 4,
                },
                1200: {
                  slidesPerView: 4,
                },
                992: {
                  slidesPerView: 3,
                },
                768: {
                  slidesPerView: 2,
                },
                576: {
                  slidesPerView: 1.2,
                },
                320: {
                  slidesPerView: 1.2,
                },
              }}
            >
              {whoCard.map((item) => (
                <SwiperSlide key={item.title}>
                  <WhoCard
                    imgSrc={item.imgSrc}
                    title={item.title}
                    annualTurnover={item.annualTurnover}
                  />
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </div>
      </Container>
    </section>
  );
}
