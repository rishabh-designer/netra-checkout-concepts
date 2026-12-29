import React, { useRef, useState, useEffect, useMemo, useContext } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay } from "swiper";
import "swiper/css";
import "swiper/css/navigation";

import { Container } from "react-bootstrap";

import BackButton from "@/component/v3/FormElements/BackButton";
import ProductSidebarCard from "@/component/v4/ProductSidebarCard";
import NeedHelpCard from "@/component/v4/NeedHelpCard";
import RateExperienceCard from "@/component/v4/RateExperienceCard";
import QuoteCard from "@/component/v4/QuoteCard";
import WhyBuyFromBimaKavach from "@/component/v4/WhyBuyFromBimaKavach";

import ArrowLeft from "@/component/v3/Icons/ArrowLeft";
import ArrowRight from "@/component/v3/Icons/ArrowRight";

import style from "./style.module.css";
import StateContext from "@/StateContext";
import GetPaymentLinkButton from "../CommonButtons/GetPaymentLinkButton";
import { MIXPANEL_JOURNEY_TYPES } from "@/utils/mixpanelClient";

export default function QuoteOfflinePaymentLinkSection() {
  const router = useRouter();
  const { selectedInsurer, currentProduct } = useContext(StateContext);
  const journeyType = selectedInsurer?.image
      ? MIXPANEL_JOURNEY_TYPES.PRICING_ONLY
      : MIXPANEL_JOURNEY_TYPES.GET_QUOTE;

  return (
    <section className={style.quoteCommSucsBlock}>
      <Container>
        <div className={style.quoteCommSucsRow}>
          <div className={style.quoteCommSucsLft}>
            <BackButton
              icon={<ArrowLeft />}
              title="Back"
              onClick={() => router.back()}
              customClass="position-static mb-4 d-none d-lg-inline-flex"
            />
            <ProductSidebarCard customClass="d-none d-lg-block" />
            <NeedHelpCard customClass="mt-lg-4" />
            <RateExperienceCard customClass="mt-4" journeyType={journeyType} />
          </div>
          <div className={style.quoteCommSucsRght}>
            <div className={style.quoteCommSucsMain}>
              <div className={style.quoteCommSucsTop}>
                <BackButton
                  icon={<ArrowLeft />}
                  onClick={() => router.back()}
                  customClass="position-static d-lg-none"
                />
              </div>
              <h1 className="font28-b text-secondary">
                This Purchase Needs Personal Assistance
              </h1>
              <p className="font18-m">
                This policy is not available for immediate purchase, right now.
                Do not worry - we can send you a payment link to complete your
                purchase.
              </p>
              <div className="d-flex flex-column gap-4 w-100">
                {/* First row: Image and Button with space between */}
                <div className="d-flex flex-column flex-lg-row align-items-start align-items-lg-center justify-content-between gap-4 w-100">
                  {selectedInsurer?.image && (
                    <div className={`${style.thankYouHdrLogo}`}>
                      <i>
                        <Image
                          src={selectedInsurer.image}
                          width={150}
                          height={70}
                          alt={selectedInsurer?.name}
                        />
                      </i>
                    </div>
                  )}
                  
                  <div className={`${style.thankYouActnBtn} mt-0`}>
                    <GetPaymentLinkButton />
                  </div>
                </div>
                
                {/* Second row: Details with space between */}
                <div className="d-flex flex-column flex-lg-row align-items-start align-items-lg-center justify-content-between gap-4 w-100">
                  {selectedInsurer?.name && (
                    <div className="flex-shrink-0">
                      <span className={"font14-m text-secondaryLight"}>
                        Insurance Company
                      </span>
                      <p className="font18-b text-secondary m-0">
                        {selectedInsurer?.name}
                      </p>
                    </div>
                  )}
                  <div className="flex-shrink-0">
                    <span className={"font14-m text-secondaryLight"}>
                      Insurance Policy
                    </span>
                    <p className="font18-b text-secondary m-0">
                      {currentProduct?.name}
                    </p>
                  </div>
                  <div className="flex-shrink-0">
                    <span className={"font14-m text-secondaryLight"}>
                      Premium Amount
                    </span>
                    <p className="font18-b text-secondary m-0">
                      ₹{selectedInsurer.premium}
                    </p>
                  </div>
                </div>
              </div>
              <hr className="my-3 my-md-4"></hr>
            </div>
            <WhyBuyFromBimaKavach />
          </div>
        </div>
      </Container>
    </section>
  );
}
