import React, { useContext } from "react";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

import { Container } from "react-bootstrap";

import BackButton from "@/component/v3/FormElements/BackButton";
import ProductSidebarCard from "@/component/v4/ProductSidebarCard";
import NeedHelpCard from "@/component/v4/NeedHelpCard";
import RateExperienceCard from "@/component/v4/RateExperienceCard";
import QuoteItemCard from "@/component/v4/QuoteItemCard";
import WhyBuyFromBimaKavach from "@/component/v4/WhyBuyFromBimaKavach";
import ShieldIcon from "@/component/v4/ShieldIcon";

import ArrowLeft from "@/component/v3/Icons/ArrowLeft";

import style from "./style.module.css";
import StateContext from "@/StateContext";
import { MIXPANEL_JOURNEY_TYPES } from "@/utils/mixpanelClient";

export default function QuoteComparisonSuccessSection() {
  const router = useRouter();
  const { compareItems, currentProduct } = useContext(StateContext);
  const searchParams = useSearchParams();
  const quote_uuid = searchParams.get("quote_uuid");
  const journeyType = MIXPANEL_JOURNEY_TYPES.GET_QUOTE;


  return (
    <section className={style.quoteCommSucsBlock}>
        <div className={style.quoteCommSucsRow}>
          <div className={style.quoteCommSucsLft}>
            <BackButton
              icon={<ArrowLeft />}
              title="Back to Quotes"
              onClick={() => router.back()}
              customClass="position-static mb-4 d-none d-lg-inline-flex"
            />
            <ProductSidebarCard customClass="d-none d-lg-block" />
            <NeedHelpCard isSchedule={true} customClass="mt-lg-4" />
            <RateExperienceCard customClass="mt-4" journeyType={journeyType} />
          </div>
          <div className={style.quoteCommSucsRght}>
            <BackButton
              icon={<ArrowLeft />}
              onClick={() => router.back()}
              customClass="position-static d-lg-none mb-3"
            />
            <nav className={style.quoteBreadcrumb}>
              <Link href="/" className={style.breadcrumbItem}>HOME</Link>
              <span className={style.breadcrumbSep}>/</span>
              <span className={style.breadcrumbItem}>{currentProduct?.name?.toUpperCase() || "INSURANCE"}</span>
              <span className={style.breadcrumbSep}>/</span>
              <Link href={`/quotes?quote_uuid=${quote_uuid}`} className={style.breadcrumbItem}>QUOTES</Link>
              <span className={style.breadcrumbSep}>/</span>
              <Link href={`/quote-comparison?quote_uuid=${quote_uuid}`} className={style.breadcrumbItem}>EMAIL QUOTES</Link>
              <span className={style.breadcrumbSep}>/</span>
              <span className={`${style.breadcrumbItem} ${style.breadcrumbCurrent}`}>QUOTES SENT</span>
            </nav>
            <div className={style.quoteCommSucsMain}>
              <div className={style.quoteCommSucsHdr}>
                <div className={style.quoteCommSucsHdrLeft}>
                  <h1 className={style.sucsHeading}>
                    Your Comparison Report Has Been Emailed
                  </h1>
                  <p className={style.sucsDesc}>
                    Success! Your quote comparison report has been sent to your
                    email
                  </p>
                </div>
                <ShieldIcon />
              </div>
              <hr className="my-3 my-md-4"></hr>
              <h5 className="font20-b">Quotes in Your Report:</h5>
              <div className={style.compareQuoteRow}>
                {compareItems.map((item, index) => (
                  <div key={`${item.insurer?.fullName}-${index}`} className={style.compareQuoteItem}>
                    <QuoteItemCard
                      policyLogo={item.insurer?.image}
                      title={item.insurer?.fullName}
                      instant={item.isImmediatePurchaseAvailable || false}
                      helpLabel={item.helpText}
                      helpValue={item.helpTextValue}
                      priceAmount={item.premium?.toLocaleString("en-IN")}
                      price={item.premium ? "show" : "noquote"}
                      small
                      onClick={() => {}}
                    />
                  </div>
                ))}
              </div>
            </div>
            <WhyBuyFromBimaKavach />
          </div>
        </div>
    </section>
  );
}
