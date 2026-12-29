import React from "react";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Scrollbar, Autoplay } from "swiper";
import "swiper/css";

import style from "./style.module.css";

export default function AboutClientSlider(props) {
  const clients = [
    {
      id: "c1",
      img: `https://${NEXT_IMAGE_BASE_URL}/v3/clients/gail.webp`,
      width: "64",
      height: "47",
    },
    {
      id: "c2",
      img: `https://${NEXT_IMAGE_BASE_URL}/v3/clients/godrej.webp`,
      width: "91",
      height: "44",
    },
    {
      id: "c3",
      img: `https://${NEXT_IMAGE_BASE_URL}/v3/clients/damensch.webp`,
      width: "139",
      height: "31",
    },
    {
      id: "c4",
      img: `https://${NEXT_IMAGE_BASE_URL}/v3/clients/daikin.webp`,
      width: "153",
      height: "32",
    },
    {
      id: "c5",
      img: `https://${NEXT_IMAGE_BASE_URL}/v3/clients/exponent.webp`,
      width: "145",
      height: "31",
    },
    {
      id: "c6",
      img: `https://${NEXT_IMAGE_BASE_URL}/v3/clients/wholeTheTruth.webp`,
      width: "76",
      height: "40",
    },
    {
      id: "c7",
      img: `https://${NEXT_IMAGE_BASE_URL}/v3/clients/panasonic.webp`,
      width: "160",
      height: "25",
    },
    {
      id: "c8",
      img: `https://${NEXT_IMAGE_BASE_URL}/v3/clients/gail.webp`,
      width: "64",
      height: "47",
    },
    {
      id: "c9",
      img: `https://${NEXT_IMAGE_BASE_URL}/v3/clients/godrej.webp`,
      width: "91",
      height: "44",
    },
    {
      id: "c10",
      img: `https://${NEXT_IMAGE_BASE_URL}/v3/clients/damensch.webp`,
      width: "139",
      height: "31",
    },
    {
      id: "c11",
      img: `https://${NEXT_IMAGE_BASE_URL}/v3/clients/daikin.webp`,
      width: "153",
      height: "32",
    },
    {
      id: "c12",
      img: `https://${NEXT_IMAGE_BASE_URL}/v3/clients/exponent.webp`,
      width: "145",
      height: "31",
    },
    {
      id: "c13",
      img: `https://${NEXT_IMAGE_BASE_URL}/v3/clients/wholeTheTruth.webp`,
      width: "76",
      height: "40",
    },
    {
      id: "c14",
      img: `https://${NEXT_IMAGE_BASE_URL}/v3/clients/panasonic.webp`,
      width: "160",
      height: "25",
    },
  ];
  return (
    <>
      <div className={style.bnrClntSldr}>
        <Swiper
          modules={[Navigation, Pagination, Scrollbar, Autoplay]}
          arrows="true"
          className={`smoothSwiper`}
          spaceBetween={20}
          infinite="true"
          loop="true"
          speed={3000}
          autoplay={{
            delay: 0,
            disableOnInteraction: false,
          }}
          breakpoints={{
            1399: {
              slidesPerView: 5,
            },
            1200: {
              slidesPerView: 4,
              spaceBetween: 20,
            },
            992: {
              slidesPerView: 4,
              spaceBetween: 20,
            },
            768: {
              slidesPerView: 4,
              spaceBetween: 20,
            },
            576: {
              slidesPerView: 4,
              spaceBetween: 20,
            },
            320: {
              slidesPerView: 4,
              spaceBetween: 20,
            },
          }}
        >
          {clients.map((item) => (
            <SwiperSlide key={item.id}>
              <div className={style.bnrClntCol}>
                <Image
                  className={style.clntSldrImg}
                  src={item.img}
                  width={item.width}
                  height={item.height}
                  alt="BimaKavach Client"
                  loading="lazy"
                  fetchPriority="low"
                />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </>
  );
}