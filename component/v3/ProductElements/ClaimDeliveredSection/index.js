import Image from "next/image";
import { useRouter } from "next/navigation";
import { NEXT_IMAGE_BASE_URL } from "@/utils";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Scrollbar, Autoplay } from "swiper";
import "swiper/swiper-bundle.css";

import { Container, Row, Col } from "react-bootstrap";

import SectionSubHeader from "@/component/v3/SectionSubHeader";
import ButtonItem from "@/component/v3/Button";
import ClaimDeliveredCard from "@/component/v3/ProductElements/ClaimDeliveredCard";

import IntimationIcon from "@/component/v3/Icons/IntimationIcon";
import ConfirmationIcon from "@/component/v3/Icons/ConfirmationIcon";
import SettlementIcon from "@/component/v3/Icons/SettlementIcon";

import style from "./style.module.css";

export default function ClaimDeliveredSection() {
  const router = useRouter();
  return (
    <section className={style.sectionContainer}>
      <Container>
        <Row className="align-items-center justify-content-between">
          <Col lg>
            <SectionSubHeader
              heading={"Claim what’s yours <span>with BimaKavach</span>"}
              // description={"We believe in transparency in every step of the way. Here’s how your journey to claiming compensation works with us."}
            />
          </Col>
          <Col lg="auto" className="d-none d-lg-flex">
            <div className={style.claimHdngRght}>
              <p>Have more questions?</p>
              <div className={style.claimHdngBtns}>
                <ButtonItem
                  title="Visit Our Claims Page"
                  variante="ghost"
                  onClick={() => router.push('/claims')}
                />
              </div>
            </div>
          </Col>
        </Row>
        <div className={`mt-lg-5 ${style.claimCntntRow}`}>
          <Row className="g-4 g-xl-5">
            <Col xl="auto" lg={4} className="order-2 order-lg-1">
              <div className={`claimCntntSldr ${style.claimCntntSldr}`}>
                <Swiper
                  modules={[Navigation, Pagination, Scrollbar, Autoplay]}
                  navigation={true}
                  spaceBetween={16}
                  infinite="true"
                  loop={true}
                  speed={1500}
                  autoplay={{
                    delay: 3000,
                    disableOnInteraction: false,
                  }}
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
                  <SwiperSlide>
                    <ClaimDeliveredCard
                      icon={<IntimationIcon />}
                      phase="1"
                      title="Intimation"
                      items={[
                        {
                          days: "INSTANT",
                          title: "Intimate your claim",
                          description: "Notify BimaKavach about your claim by contacting your Bima Relationship Manager."
                        },
                        {
                          days: "3-5 Business Days",
                          title: "We register your claim",
                          description: "We log your claim details into our system and pass it on to the insurer for further processing."
                        }
                      ]}
                    />
                  </SwiperSlide>
                  <SwiperSlide>
                    <ClaimDeliveredCard
                      icon={<ConfirmationIcon />}
                      phase="2"
                      title="Confirmation"
                      items={[
                        {
                          days: "3-5 Business Days",
                          title: "Documentation",
                          description: "Collect and submit all necessary documents to support your claim."
                        },
                        {
                          days: "3-5 Business Days",
                          title: "Evaluation begins",
                          description: "Our team assesses the claims validity & makes a good case for your claim with the insurer."
                        }
                      ]}
                    />
                  </SwiperSlide>
                  <SwiperSlide>
                    <ClaimDeliveredCard
                      icon={<SettlementIcon />}
                      phase="3"
                      title="Settlement"
                      items={[
                        {
                          days: "3-5 Business Days",
                          title: "Settlement is decided",
                          description: "The insurer determines the settlement amount based on the evaluation.",
                        },
                        {
                          days: "3-5 Business Days",
                          title: "You receive the settlement",
                          description: "The approved compensation is transferred to you.",
                          variant: "success"
                        }
                      ]}
                    />
                  </SwiperSlide>
                </Swiper>
              </div>
            </Col>
            <Col xl lg={8} className="order-1 order-lg-2">
              <div className={style.claimMedia}>
                <Image
                  src={`https://${NEXT_IMAGE_BASE_URL}/v3/ProductImages/productDeliveredImg.webp`}
                  width={809}
                  height={460}
                  alt="Claims. Delivered"
                  className={style.claimImg}
                />
              </div>
            </Col>
          </Row>
        </div>
        <div className={`d-lg-none ${style.claimHdngRght}`}>
          <p>Have more questions?</p>
          <div className={style.claimHdngBtns}>
            <ButtonItem
              title="Visit Our Claims Page"
              variante="ghost"
              size="medium"
              onClick={() => router.push('/claims')}
            />
          </div>
        </div>
      </Container>
    </section>
  );
}