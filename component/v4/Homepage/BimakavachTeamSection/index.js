import React from "react";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Scrollbar, Autoplay, EffectFade } from "swiper";

import "swiper/css";
import "swiper/css/effect-fade";
import "swiper/css/pagination";

import SectionHeading from "@/component/v4/SectionHeading";
import style from "./style.module.css";

export default function BimakavachTeamSection() {
  const teams = [
    {
      id: "T1",
      img: `https://${NEXT_IMAGE_BASE_URL}/v4/homepage/team/Tejas_Jain_Img.webp`,
      quote:
        "Tejas, our Founder & CEO, has 15+ years of insurance experience. His mission? To make insurance effortless for Indian businesses.",
      name: "Tejas Jain",
      designation: "CEO & Founder",
      speciality: "Bima Expert",
    },
    {
      id: "T2",
      img: `https://${NEXT_IMAGE_BASE_URL}/v4/homepage/team/Tejas_Jain_Img.webp`,
      quote:
        "Himani Doshi, Her mission? To make insurance effortless for Indian businesses.",
      name: "Himani Doshi",
      designation: "Bima Expert",
      speciality: "Liability",
    },
    {
      id: "T3",
      img: `https://${NEXT_IMAGE_BASE_URL}/v4/homepage/team/Tejas_Jain_Img.webp`,
      quote:
        "Ravikant Sawant, His mission? To make insurance effortless for Indian businesses.",
      name: "Ravikant Sawant",
      designation: "Bima Expert",
      speciality: "Property",
    },
    {
      id: "T4",
      img: `https://${NEXT_IMAGE_BASE_URL}/v4/homepage/team/Tejas_Jain_Img.webp`,
      quote:
        "Shruti Vishnoi, Her mission? To make insurance effortless for Indian businesses.",
      name: "Shruti Vishnoi",
      designation: "Customer Success",
      speciality: "Engineering",
    },
    {
      id: "T5",
      img: `https://${NEXT_IMAGE_BASE_URL}/v4/homepage/team/Tejas_Jain_Img.webp`,
      quote:
        "Himani Doshi, Her mission? To make insurance effortless for Indian businesses.",
      name: "Himani Doshi",
      designation: "Bima Expert",
      speciality: "Marine",
    },
    {
      id: "T6",
      img: `https://${NEXT_IMAGE_BASE_URL}/v4/homepage/team/Tejas_Jain_Img.webp`,
      quote:
        "Shruti Vishnoi, Her mission? To make insurance effortless for Indian businesses.",
      name: "Shruti Vishnoi",
      designation: "Customer Success",
      speciality: "Employee",
    },
  ];

  return (
    <section className={style.sectionContainer}>
      <SectionHeading heading='Get To Know The <span>BimaKavach Team</span>' />
      <div className={`teamSldr ${style.teamSldr}`}>
        <Swiper
          modules={[Navigation, Pagination, Scrollbar, Autoplay, EffectFade]}
          slidesPerView={1}
          loop={true}
          effect="fade"
          fadeEffect={{ crossFade: true }}
          speed={1000}
          autoplay={{
            delay: 4000,
            disableOnInteraction: false,
          }}
          pagination={{
            type: "progressbar",
          }}
          allowTouchMove={false}
          simulateTouch={false}
        >
          {teams.map((item) => (
            <SwiperSlide key={item.id}>
              <div className={`${style.teamName} ${style.slideLeft}`}>
                {Array(20)
                  .fill(item.name)
                  .map((name, index) => (
                    <span key={index}>{name}</span>
                  ))}
              </div>
              <div className={style.teamCol}>
                <div className={style.teamTtl}>
                  <h6>{item.name}</h6>
                  <p>
                    {item.designation}
                    <span></span>
                    {item.speciality}
                  </p>
                </div>
                <div className={style.teamMedia}>
                  <i>
                    <Image
                      className={style.teamImg}
                      src={item.img}
                      width={320}
                      height={320}
                      alt={item.name}
                      loading="lazy"
                      fetchPriority="low"
                    />
                  </i>
                </div>
                <div className={style.teamInfo}>
                  <p>{item.quote}</p>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
}