import React, { useRef, useEffect, useMemo } from "react";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

import { Container, Row, Col } from "react-bootstrap";

import SectionHeading from "@/component/v4/SectionHeading";

import QuoteIcon from "@/component/v4/LandingPageElements/Icons/QuoteIcon";

import style from "./style.module.css";

export default function TestimonialSection() {
  const sectionRef = useRef(null);
  const swiperRef = useRef(null);

  const paginationRef = useRef(null);

  const lpTestimonialData = [
    {
      id: 1,
      companyName: "Infilect Technologies Pvt. Ltd.",
      description:
        "Had great experience with BimaKavach team- They had very good hold of insurance stuffs and attitude in terms of understanding the customer requirements and helping them out. Great Job. Keep up the good work. Thanks . :)",
      tags: ["Product Expertise", "Problem Assessment"],
      image: `https://${NEXT_IMAGE_BASE_URL}/v4/lp/testimonialCompany/InfilectTechnologies.webp`,
    },
    {
      id: 2,
      companyName: "NonStop io Technologies Pvt. Ltd.",
      description:
        "Our experience with BimaKavch is very good. Their customer understanding and response rate is appreciable. Claims are settled smoothly, need not to be followed up. Provides clarification on any doubt or query immediately.",
      tags: ["Claims Servicing", "Problem Assessment"],
      image: `https://${NEXT_IMAGE_BASE_URL}/v4/lp/testimonialCompany/NonStopIOTechnologies.webp`,
    },
    {
      id: 3,
      companyName: "Maan Aluminium Ltd.",
      description:
        "BimaKavach services are too good, We get reminders for renewal of policies well in advance and get competitive premiums also, claim settlement services are also better and get quick response from entire team.",
      tags: ["Customer Experience", "Speed"],
      image: `https://${NEXT_IMAGE_BASE_URL}/v4/lp/testimonialCompany/MaanAluminium.webp`,
    },
    {
      id: 4,
      companyName: "Firstprinciple Appsforbharat Pvt. Ltd.",
      description:
        "Special credit to BimaKavach for making sure I got the sum assured from TPAs ​​smoothly and hassle free. And appreciates the insurance cover. The whole process was stress free because of BimaKavach's claims team and smiling helping attitude as whenever needed team helped as needed very easily. Thank you very much Team. Good job !",
      tags: ["Claims Servicing", "Speed"],
      image: `https://${NEXT_IMAGE_BASE_URL}/v4/lp/testimonialCompany/Appsforbharat.webp`,
    },
    {
      id: 5,
      companyName: "Naagin Sauce",
      description:
        "BimaKavach truly simplified insurance for us. They were patient with questions, gave good advice, the prices were the best we could find, and the communication all round was very positive. It's clear they care about their clients.",
      tags: ["Problem Assessment", "Savings"],
      image: `https://${NEXT_IMAGE_BASE_URL}/v4/lp/testimonialCompany/NaaginSauce.webp`,
    },
    {
      id: 6,
      companyName: "Local Ferment Co",
      description:
        "Dealing with BimaKavach has been a great experience. Their prices are the best in the market, and their process to procure the policy is seamless and straightforward. Their team was present to address our questions and simplify the process for us.",
      tags: ["Savings", "Product Expertise"],
      image: `https://${NEXT_IMAGE_BASE_URL}/v4/lp/testimonialCompany/LocalFermentCo.webp`,
    },
  ];

  const swiperSettings = useMemo(
    () => ({
      modules: [Autoplay, Pagination],
      spaceBetween: 12,
      loop: false,
      speed: 1500,
      autoplay: {
        delay: 10000,
        disableOnInteraction: false,
      },
      centeredSlides: true,
      breakpoints: {
        320: { slidesPerView: 1.1 },
        768: { slidesPerView: 1.1 },
        992: { slidesPerView: 2.2 },
        1200: { slidesPerView: 2.2 },
      },
      pagination: {
        clickable: true,
        el: paginationRef.current,
      },
      onBeforeInit: (swiper) => {
        swiper.params.pagination.el = paginationRef.current;
      },
    }),
    []
  );

  useEffect(() => {
    if (!sectionRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];

        if (swiperRef.current) {
          if (entry.isIntersecting) {
            swiperRef.current.autoplay.start();
          } else {
            swiperRef.current.autoplay.stop();
          }
        }
      },
      { threshold: 0.1 } // 10% of section should be visible to trigger
    );

    observer.observe(sectionRef.current);

    return () => {
      if (sectionRef.current) observer.unobserve(sectionRef.current);
      observer.disconnect();
    };
  }, []);
  return (
    <section ref={sectionRef} className={style.sectionContainer}>
      <Container>
        <SectionHeading
          heading="Real Feedback From <em><i>Real Companies</i></em>"
          fontWeight="normal"
          customClass="fade-in"
        />
      </Container>
      <div className={`${style.lpTestiRow} d-none d-lg-block`}>
        <Container>
          <Row className="g-4">
            {lpTestimonialData.map(({ id, companyName, description, tags, image }) => (
              <Col key={id} lg={4}>
                <div className={`${style.lpTestiCol} fade-in`}>
                  <div className={style.lpTestiText}>
                    <i><QuoteIcon /></i>
                    <p className="font16-m text-secondary">{description}</p>
                  </div>
                  <div className={style.lpTestiInfo}>
                    <div>
                      <h5 className="font14-b">{companyName}</h5>
                      <div className={style.lpTestiTags}>
                        {tags?.map((tag, idx) => (
                          <span key={idx} className="font12-m text-secondaryLight">{tag}</span>
                        ))}
                      </div>
                    </div>
                    <i>
                      <Image
                        src={image}
                        width={42}
                        height={20}
                        alt={companyName}
                        loading="lazy"
                        fetchPriority="low"
                      />
                    </i>
                  </div>
                </div>
              </Col>
            ))}
          </Row>
        </Container>
      </div>
      <div className={`${style.lpTestiSldr} d-lg-none`}>
        <Swiper
          {...swiperSettings}
          onSwiper={(s) => (swiperRef.current = s)}
        >
          {lpTestimonialData.map(({ id, companyName, description, tags, image }) => (
            <SwiperSlide key={id}>
              <div className={style.lpTestiCol}>
                <div className={style.lpTestiText}>
                  <i><QuoteIcon /></i>
                  <p className="font16-m text-secondary">{description}</p>
                </div>
                <div className={style.lpTestiInfo}>
                  <div>
                    <p className="font14-b">{companyName}</p>
                    <div className={style.lpTestiTags}>
                      {tags?.map((tag, idx) => (
                        <span key={idx} className="font12-m text-secondaryLight">{tag}</span>
                      ))}
                    </div>
                  </div>
                  <i>
                    <Image
                      src={image}
                      width={42}
                      height={20}
                      alt={companyName}
                      loading="lazy"
                      fetchPriority="low"
                    />
                  </i>
                </div>
              </div>
            </SwiperSlide>
          ))}
          {/* Pagination */}
          <div ref={paginationRef} className="swiperPagination2"></div>
        </Swiper>
      </div>
    </section>
  );
}
