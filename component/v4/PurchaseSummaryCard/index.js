import React, { useContext, useEffect, useState } from "react";
import Image from "next/image";
import StateContext from "@/StateContext";
import { useSearchParams } from "next/navigation";
import { getQuotesByUUID } from "@/services/productService";
import { saveQuoteSession } from "@/utils";

import Form from "react-bootstrap/Form";

import TooltipItem from "@/component/v4/FormElements/TooltipItem";
import ButtonItem from "@/component/v3/Button";

import TooltipIcon from "@/component/v4/Icons/TooltipIcon";
import ArrowDown from "@/component/v3/Icons/ArrowDown";
import CrossIcon from "@/component/v4/Icons/CrossIcon";
import ArrowRight from "@/component/v3/Icons/ArrowRight";

import style from "./style.module.css";
import { usePurchaseFlow } from "@/ContextAPI/PurchaseFlowContext";

export default function PurchaseSummaryCard({ children }) {
  const searchParams = useSearchParams();
  const quote_uuid = searchParams.get("quote_uuid");

  const [isVisible, setIsVisible] = useState(false);

  // Use the PurchaseFlowContext
  const {
    currentStep,
    STEP_CONSTANTS,
    isReviewConfirmed,
    setIsReviewConfirmed,
    orderSummaryData,
  } = usePurchaseFlow();

  const {
    selectedInsurer,
    setSelectedInsurer,
    selectedQuote,
    setSelectedQuote,
    setInsurerQuote,
    setInsurerQuoteDetails,
    currentProduct,
  } = useContext(StateContext);

  const toggleVisibility = () => {
    setIsVisible(!isVisible);
  };

  const hasAmount = (amount) =>
    amount !== undefined && amount !== null && amount !== "";

  const getAmount = (amount, fallback = 0) =>
    hasAmount(amount) ? Number(amount) : fallback;

  const formatAmount = (amount) =>
    Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  useEffect(() => {
    (async () => {
      if (quote_uuid && !selectedInsurer?.id) {
        const data = await getQuotesByUUID({ quote_uuid });
        if (
          data &&
          (data?.quotes?.length || data?.noQuotes?.length) &&
          data?.quote_details?.latest_selected_item_uuid
        ) {
          setInsurerQuote(data.quotes);
          setInsurerQuoteDetails(data.quote_details);
          saveQuoteSession(data.quote_details);
          // set session for quote details and quote list
          if (data.quote_details.latest_selected_item_uuid) {
            let filterQuote = data.quotes.filter(
              (item) =>
                item.quote_item_uuid ===
                data.quote_details.latest_selected_item_uuid
            )[0];
            setSelectedInsurer({
              ...filterQuote,
              ...filterQuote.insurer,
              premium: filterQuote.premium,
            });
            setSelectedQuote(filterQuote);
          }
        }
      }
    })();
  }, [quote_uuid, selectedInsurer]);

  const renderCost = (cost) => {
    return cost?.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const shouldUseOrderSummary = currentStep === STEP_CONSTANTS.REVIEW;
  const reviewPremium = hasAmount(orderSummaryData?.net_premium)
    ? orderSummaryData?.net_premium
    : orderSummaryData?.premium;
  const premiumAmount =
    shouldUseOrderSummary && hasAmount(reviewPremium)
      ? getAmount(reviewPremium)
      : getAmount(selectedQuote?.premium);
  const gstAmount =
    shouldUseOrderSummary && hasAmount(orderSummaryData?.gst)
      ? getAmount(orderSummaryData?.gst)
      : premiumAmount * 0.18;
  const stampDutyAmount =
    shouldUseOrderSummary &&
    hasAmount(orderSummaryData?.stamp_duty ?? orderSummaryData?.stampDuty)
      ? getAmount(orderSummaryData?.stamp_duty ?? orderSummaryData?.stampDuty)
      : 0;
  const totalAmount =
    shouldUseOrderSummary && hasAmount(orderSummaryData?.total_premium)
      ? getAmount(orderSummaryData?.total_premium)
      : premiumAmount + gstAmount + stampDutyAmount;

  return (
    <>
      {selectedQuote?.insurer?.id && (
        <div
          id={`purchase-summary-card-${selectedQuote?.insurer?.id}`}
          className={`${style.prchsSmmryOuter} ${
            isVisible ? style.prchsSmmryCollapsed : ""
          }`}
        >
          <button
            type="button"
            className={`d-lg-none ${style.prchsSmmryCloseBtn}`}
            onClick={toggleVisibility}
            aria-label="Close summary"
          >
            <CrossIcon />
          </button>
          {/* currentProduct loads from sessionStorage after the first render. */}
          {currentProduct && (
            <div className={style.prchsSmmryPrdct}>
              {currentProduct.image && (
                <i>
                  <Image
                    src={currentProduct.image}
                    width={72}
                    height={72}
                    alt={currentProduct.name || ""}
                  />
                </i>
              )}
              <h3 className={style.prchsSmmryPrdctName}>{currentProduct.name}</h3>
            </div>
          )}
          <div className={style.prchsSmmryCol}>
            <div className={style.prchsSmmryCardWrap}>
            <div className={style.prchsSmmryHdr} onClick={toggleVisibility}>
              <h4 className={style.prchsSmmryHdrTitle}>Purchase Summary</h4>
              <h4 className={`${style.prchsSmmryHdrTitle} d-lg-none ${style.mblShow}`}>
                <span className={style.mblCostLabel}>
                  Total Cost:
                  <i className={style.mblCostInfo} aria-hidden="true">
                    <TooltipIcon />
                  </i>
                </span>
                <span className={style.mblCostValue}>₹{formatAmount(totalAmount)}</span>
              </h4>
              <i className="d-none d-lg-flex">
                <TooltipItem text="Items included in the total amount of your policy" />
              </i>
              <i className="d-lg-none">
                <ArrowDown />
              </i>
            </div>
            <div className={style.prchsSmmryBdy}>
              <div className={style.prchsSmmryInsurer}>
                {selectedQuote?.insurer?.image && (
                  <i>
                    <Image
                      src={selectedQuote.insurer.image}
                      width={115}
                      height={38}
                      alt={currentProduct?.fullName || ""}
                    />
                  </i>
                )}
                <span className={style.prchsSmmryInsurerName}>
                  {selectedQuote?.insurer?.fullName}
                </span>
              </div>
              <div className={style.priceSection}>
                <h4 className={style.priceSectionTitle}>Price Details</h4>
                <ul className={style.priceRows}>
                  <li className={style.priceRow}>
                    <span className={style.priceLabel}>Premium</span>
                    <span className={style.priceValue}>₹{formatAmount(premiumAmount)}</span>
                  </li>
                  <li className={style.priceRow}>
                    <span className={style.priceLabel}>GST (18%)</span>
                    <span className={style.priceValue}>₹{formatAmount(gstAmount)}</span>
                  </li>
                  {stampDutyAmount > 0 && (
                    <li className={style.priceRow}>
                      <span className={style.priceLabel}>Stamp Duty</span>
                      <span className={style.priceValue}>
                        ₹{formatAmount(stampDutyAmount)}
                      </span>
                    </li>
                  )}
                </ul>
                <hr className={style.priceDivider} />
                <ul className={style.priceRows}>
                  <li className={style.priceRow}>
                    <span className={style.priceLabel}>Total Cost</span>
                    <span className={style.totalValue}>₹{formatAmount(totalAmount)}</span>
                  </li>
                </ul>
              </div>
              {currentStep === STEP_CONSTANTS.REVIEW && (
                <div className={style.disclaimer}>
                  <Form.Check
                    id="payment-confirm-checkbox"
                    label="I confirm all details provided are correct. I understand the broker is not responsible for policy creation errors, as this depends on the insurance company."
                    name="paymentConfirm"
                    type="checkbox"
                    value={isReviewConfirmed}
                    onClick={() => {
                      setIsReviewConfirmed(!isReviewConfirmed);
                    }}
                    className={style.disclaimerCheck}
                  />
                </div>
              )}
            </div>
            </div>
            <div className={`${style.prchsSmmryFtr} ${currentStep === STEP_CONSTANTS.REVIEW ? style.reviewStepFtr : ""}`}>
              {currentStep === STEP_CONSTANTS.REVIEW &&
                <div className={style.prchsSmmryTop}>
                  <ButtonItem
                    id="purchase-flow-confirm-and-continue-btn"
                    title="Continue"
                    size="big"
                    isFontNormal={true}
                    variante="violet"
                    rightIcon={<ArrowRight />}
                    onClick={toggleVisibility}
                    className="w-100"
                  />
                </div>
              }
              <div className={style.prchsSmmryBtm}>{children}</div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
