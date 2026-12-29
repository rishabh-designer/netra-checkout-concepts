import React, { useRef, useState, useEffect, useMemo, useContext } from "react";
import { useRouter } from "next/router";
import { useSearchParams } from "next/navigation";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay } from "swiper";
import "swiper/css";
import "swiper/css/navigation";

import StateContext from "@/StateContext";
import QuoteCard from "@/component/v4/QuoteCard";
import L2QuestionModal from "@/component/v3/PolicyElements/L2QuestionModal";
import { UpdateQuotes } from "@/services/productService";
import { getL2QuestionsByProductId } from "@/services/questionService";
import {
  filterEnableData,
  resolveCompanyUuid,
  resolveQuoteUuid,
  saveQuoteSession,
} from "@/utils";
import { usePurchaseFlow } from "@/ContextAPI/PurchaseFlowContext";
import {
  MIXPANEL_THANK_YOU_ACTIONS,
  trackThankYouPageAction,
  trackQuoteSelected,
} from "@/utils/analytics/mixpanel";
import QuoteItemCard from "@/component/v4/QuoteItemCard";

import ArrowRight from "@/component/v3/Icons/ArrowRight";
import ArrowLeft from "@/component/v3/Icons/ArrowLeft";

import style from "./style.module.css";

export default function ThankYouQuotes({ customClass, journeyType = "" }) {
  const {
    currentClient,
    currentProduct,
    insurerQuote,
    insurerQuoteDetails,
    setL2QuestionList,
    setSelectedInsurer,
    setSelectedQuote,
  } = useContext(StateContext);
  const { setAlternateContactPerson, setAlternateContactPersonDetails } =
    usePurchaseFlow();
  const router = useRouter();
  const searchParams = useSearchParams();
  const prevRef = useRef(null);
  const nextRef = useRef(null);

  const [isSwiperReady, setSwiperReady] = useState(false);
  const [showL2Question, setShowL2Question] = useState(false);
  const [loadingQuoteItemUuid, setLoadingQuoteItemUuid] = useState("");

  useEffect(() => {
    setSwiperReady(true);
  }, []);

  const swiperSettings = useMemo(
    () => ({
      modules: [Navigation, Autoplay],
      spaceBetween: 24,
      loop: true,
      speed: 1500,
      autoplay: {
        delay: 3000,
        disableOnInteraction: false,
      },
      breakpoints: {
        320: { slidesPerView: 1 },
        768: { slidesPerView: 2 },
        1024: { slidesPerView: 2 },
        1200: { slidesPerView: 2.8 },
      },
      navigation: {
        prevEl: prevRef.current,
        nextEl: nextRef.current,
      },
      onSwiper: (swiper) => {
        setTimeout(() => {
          swiper.params.navigation.prevEl = prevRef.current;
          swiper.params.navigation.nextEl = nextRef.current;

          swiper.navigation.init();
          swiper.navigation.update();
        });
      },
    }),
    [],
  );

  const preparedQuotes = useMemo(() => {
    if (!insurerQuote) return [];
    if (insurerQuote.length < 4) {
      return [...insurerQuote];
    }
    return insurerQuote;
  }, [insurerQuote]);

  if (preparedQuotes.length === 0) return null;

  const getQuoteUuid = () =>
    resolveQuoteUuid(
      searchParams.get("quote_uuid"),
      insurerQuoteDetails?.quote_uuid
    );

  const getCompanyUuid = () =>
    resolveCompanyUuid(
      searchParams.get("company_uuid"),
      currentClient?.company_uuid,
    );

  const handleQuotePricingClick = async (quoteItem) => {
    if (!quoteItem || loadingQuoteItemUuid) return;

    const quote_uuid = getQuoteUuid();
    const company_uuid = getCompanyUuid();

    if (!quote_uuid) {
      router.push("/quotes");
      return;
    }

    saveQuoteSession({ quote_uuid });
    sessionStorage.setItem("_selected_quote", JSON.stringify(quoteItem));
    setSelectedQuote(quoteItem);
    trackQuoteSelected({
      product: currentProduct,
      quote: quoteItem,
    });

    setLoadingQuoteItemUuid(quoteItem.quote_item_uuid || quoteItem.insurer?.id);

    try {
      const quotesDetails = await UpdateQuotes({
        quote_uuid,
        quote_item_uuid: quoteItem?.quote_item_uuid,
        insurerId: quoteItem?.premium ? quoteItem?.insurer?.id : quoteItem.id,
      });

      if (quotesDetails?.id) {
        setAlternateContactPerson(
          quotesDetails?.buyer_name ||
            quotesDetails?.buyer_email ||
            quotesDetails?.buyer_mobile,
        );
        setAlternateContactPersonDetails({
          buyer_name: quotesDetails?.buyer_name || "",
          buyer_email: quotesDetails?.buyer_email || "",
          buyer_mobile: quotesDetails?.buyer_mobile || "",
        });
      }

      const productId = currentProduct?.id || insurerQuoteDetails?.product;
      const insurerId = quoteItem?.premium
        ? quoteItem?.insurer?.id
        : quoteItem.id;

      const response = await getL2QuestionsByProductId({
        productId,
        insurerId,
      });

      const l2Questions = filterEnableData(response);
      setL2QuestionList(l2Questions);

      if (quoteItem?.premium) {
        setSelectedInsurer({
          ...quoteItem,
          ...quoteItem.insurer,
          premium: quoteItem.premium,
        });
      } else {
        setSelectedInsurer({ ...quoteItem });
      }

      if (l2Questions.length) {
        setShowL2Question(true);
        return;
      }

      if (quoteItem.isImmediatePurchaseAvailable) {
        const params = new URLSearchParams({ quote_uuid });
        if (company_uuid) params.set("company_uuid", company_uuid);
        router.push(`/quotes/purchase-flow?${params.toString()}`);
        return;
      }

      if (!quoteItem?.premium) {
        router.replace("/thank-you?status=failed");
        return;
      }

      router.replace(
        `/thank-you?status=progress&quote_uuid=${quote_uuid}&quote_item_uuid=${quoteItem.quote_item_uuid}`
      );
    } finally {
      setLoadingQuoteItemUuid("");
    }
  };

  return (
    <>
      <div className={`${style.thankQuoteCol} ${customClass}`}>
        <div className={style.thankQuoteTtl}>
          <h3 className="font24-b text-secondary m-0">
            Other Quotes for This Policy
          </h3>
        </div>
        <div className={`cmnSctnSldr1 ${style.otherQuoteSldr}`}>
          {isSwiperReady && (
            <Swiper {...swiperSettings}>
              {preparedQuotes?.map((item, index) => (
                <SwiperSlide key={`${item.insurer?.fullName}-${index}`}>
                  <QuoteItemCard
                    policyLogo={item.insurer?.image}
                    title={item.insurer?.fullName}
                    helpLabel={item.helpText}
                    helpValue={item.helpTextValue}
                    priceAmount={item.premium?.toLocaleString("en-IN")}
                    price={item.premium ? "show" : "noquote"}
                    instant={item.isImmediatePurchaseAvailable || false}
                    small
                    onClick={() => {
                      if (journeyType) {
                        trackThankYouPageAction({
                          action:
                            MIXPANEL_THANK_YOU_ACTIONS.OTHER_QUOTES_SELECTED,
                          journeyType,
                          otherQuotesSelectedCount: index + 1,
                        });
                      }
                      handleQuotePricingClick(item);
                    }}
                  />
                </SwiperSlide>
              )) || []}
            </Swiper>
          )}
        </div>
        {/* Navigation */}
        <div className={`swiperNavigation ${style.swiperNavigation}`}>
          <button
            ref={prevRef}
            className="swiperPrevBtn"
            aria-label="Previous slide"
          >
            <ArrowLeft />
          </button>
          <button
            ref={nextRef}
            className="swiperNextBtn"
            aria-label="Next slide"
          >
            <ArrowRight />
          </button>
        </div>
      </div>
      <L2QuestionModal
        handleClose={() => setShowL2Question(false)}
        show={showL2Question}
        enableMixpanelTracking
      />
    </>
  );
}
