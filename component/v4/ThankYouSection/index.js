import React, { useContext } from "react";
import { useSearchParams } from "next/navigation";
import { useRouter } from 'next/router';

import { Container } from "react-bootstrap";

import StateContext from "@/StateContext";
import HeaderPlain from "@/component/v3/HeaderPlain";
import FooterPlain from "@/component/v3/FooterPlain";
import ProductSidebarCard from "@/component/v4/ProductSidebarCard";
import NeedHelpCard from "@/component/v4/NeedHelpCard";
import RateExperienceCard from "@/component/v4/RateExperienceCard";
import ThankYouCard from "@/component/v4/ThankYouCard";
import ThankYouQuotes from "@/component/v4/ThankYouQuotes";

import ArrowLeft from "../../v3/Icons/ArrowLeft";

import style from "./style.module.css";
import BackButton from "@/component/v3/FormElements/BackButton";
import { MIXPANEL_JOURNEY_TYPES } from "@/utils/analytics/mixpanel";
import { resolveQuoteUuid } from "@/utils";

export default function ThankYouSection(props) {
  const { showInsurer } = props;
  const router = useRouter();
  const searchParams = useSearchParams();
  const { selectedInsurer, insurerQuoteDetails } = useContext(StateContext);
  const hasInsurerDetails = Boolean(selectedInsurer?.premium);
  const shouldShowInsurer = Boolean(showInsurer || hasInsurerDetails);
  const quoteUuid = resolveQuoteUuid(
    searchParams.get("quote_uuid"),
    insurerQuoteDetails?.quote_uuid
  );
  const journeyType = shouldShowInsurer
    ? MIXPANEL_JOURNEY_TYPES.PRICING_ONLY
    : MIXPANEL_JOURNEY_TYPES.GET_QUOTE;
    
  const handleBack = () => {
      router.back();
  };

  return (
    <section
      className={`${style.thankYouBlock} ${
        shouldShowInsurer ? style.thankYouBlockPadded : ""
      }`}
    >
      <HeaderPlain />
      <div className={style.thankYouContainer}>
        <Container>
          <BackButton
            icon={<ArrowLeft />}
            title="Go Back"
            onClick={handleBack}
            customClass="position-static d-none d-lg-inline-flex mb-4"
          />
          <div className={style.thankYouRow}>
            <div className={style.thankYouLeftCol}>
              <ProductSidebarCard customClass="d-none d-lg-block" />
              <NeedHelpCard customClass="mt-lg-4" journeyType={journeyType} />
              {quoteUuid && (
                <RateExperienceCard
                  customClass="mt-4"
                  journeyType={journeyType}
                  quoteUuid={quoteUuid}
                />
              )}
            </div>
            <div
              className={`${style.thankYouRightCol} ${
                shouldShowInsurer ? style.thankYouRightColPadded : ""
              }`}
            >
              <ThankYouCard showInsurer={shouldShowInsurer} journeyType={journeyType}>
                <BackButton
                  icon={<ArrowLeft />}
                  onClick={handleBack}
                  customClass="position-static d-lg-none"
                />
              </ThankYouCard>
              <ThankYouQuotes journeyType={journeyType} />
            </div>
          </div>
        </Container>
      </div>
      <FooterPlain />
    </section>
  );
}
