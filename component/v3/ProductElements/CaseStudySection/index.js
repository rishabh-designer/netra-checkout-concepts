import { NEXT_IMAGE_BASE_URL } from "@/utils";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Scrollbar, Autoplay } from "swiper";
import "swiper/swiper-bundle.css";

import { Container } from "react-bootstrap";

import SectionHeading from "@/component/v3/SectionHeader";
import CaseStudyCard from "@/component/v3/ProductElements/CaseStudyCard";

import style from "./style.module.css";
import { getCaseStudyList } from "@/services/emailVerfily";
import { useEffect, useState } from "react";

export default function CaseStudySection() {
  const [caseStudyList, setCaseStudyList] = useState([]);

  const getCaseStudy = async () => {
    const res = await getCaseStudyList();
    if(res){
      setCaseStudyList(res);
    }
  };

  useEffect(() => {
    getCaseStudy();
  }, []);
  return (
    <section className={style.sectionContainer}>
      <Container>
        <SectionHeading
          heading={"Bima <span>Archives</span>"}
          description={
            "Find quick answers and understand insurance with engaging case studies relevant to your business."
          }
          size="medium"
        />
        <div className={`caseStudySldr ${style.sectionInner}`}>
          <Swiper
            modules={[Navigation, Pagination, Scrollbar]}
            navigation={true}
            spaceBetween={24}
            infinite="true"
            loop={true}
            speed={1500}
            breakpoints={{
              1399: {
                slidesPerView: 1,
              },
              1200: {
                slidesPerView: 1,
              },
              992: {
                slidesPerView: 1,
              },
              768: {
                slidesPerView: 1,
              },
              576: {
                slidesPerView: 1,
              },
              320: {
                slidesPerView: 1,
              },
            }}
          >
            {caseStudyList.map((caseStudy, index) => (
              <SwiperSlide key={index}>
                <CaseStudyCard
                  case_study_details_id={caseStudy.id}
                  imgSrc={caseStudy.case_study_image}
                  description={caseStudy.case_study_body}
                  location={"INDIA"}
                />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </Container>
    </section>
  );
}
