import React from "react";
import Head from "next/head";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import HeaderPlain from "@/component/v3/HeaderPlain";
import BackButton from "@/component/v3/FormElements/BackButton";
import PurchaseFlowStepper from "@/component/v4/PurchaseFlowStepper";
import QuoteDisclaimerFooter from "@/component/v4/QuoteDisclaimerFooter";
import ButtonItem from "@/component/v3/Button";
import PurchaseSummaryCard from "@/component/v4/PurchaseSummaryCard";
import usePurchaseFlowPage from "@/component/PurchaseFlow/usePurchaseFlowPage";

import ArrowRight from "@/component/v3/Icons/ArrowRight";
import ArrowLeft from "@/component/v3/Icons/ArrowLeft";

import style from "@/assets/css/purchaseFlow.module.css";

export default function PurchaseFlow() {
  const { steps, currentStep, goBack, stepTitle, stepForm, continueButton, modals } =
    usePurchaseFlowPage();

  return (
    <>
      <Head>
        <title>Purchase Flow | BimaKavach</title>
        <meta name="description" content="" />
        <meta name="robots" content="noindex" />
      </Head>
      <section className={style.purchaseFlowOuter}>
        <HeaderPlain talkExpert />
        <div className={style.purchaseFlowBlock}>
          <div className={style.purchaseFlowRow}>
            {/* Left Side */}
            <div className={style.purchaseFlowLeft}>
              <div className={style.purchaseFlowHdr}>
                <div className="d-flex align-items-center gap-2">
                  <BackButton
                    icon={<ArrowLeft />}
                    onClick={goBack}
                    closeButton={true}
                    customClass="position-static"
                  />
                  <h2 className={`${style.purchaseFlowTitle} d-inline-block m-0`}>
                    {stepTitle}
                  </h2>
                </div>
                {steps.length === 1 ? null : (
                  <PurchaseFlowStepper
                    steps={steps}
                    activeStep={currentStep}
                    customClass="mt-3"
                  />
                )}
              </div>
              <div className={style.purchaseFlowContent}>
{stepForm}
              </div>
              <div className={style.kozamRow} aria-hidden="true">
                <Image
                  src={`https://${NEXT_IMAGE_BASE_URL}/2026/common/kozam.webp`}
                  width={581}
                  height={581}
                  alt=""
                  className={`${style.kozam} ${style.kozamLeft}`}
                  loading="lazy"
                />
                <Image
                  src={`https://${NEXT_IMAGE_BASE_URL}/2026/common/kozam.webp`}
                  width={581}
                  height={581}
                  alt=""
                  className={`${style.kozam} ${style.kozamRight}`}
                  loading="lazy"
                />
              </div>
              <div className={style.purchaseFlowLeftFtr}>
                {/* Footer */}
                <QuoteDisclaimerFooter />
              </div>
            </div>
            {/* Right Side - Review Summary */}
            <div className={style.purchaseFlowRight}>
              <div className={style.summaryCardWrap}>
              <div className={style.summaryCardTop}>
              <PurchaseSummaryCard>
                <ButtonItem
                  id="purchase-flow-confirm-and-continue-btn"
                  title={continueButton.title}
                  size="big"
                  isFontNormal={true}
                  variante={continueButton.variante}
                  rightIcon={<ArrowRight />}
                  onClick={continueButton.onClick}
                  className="w-100"
                  loading={continueButton.loading}
                  disabled={continueButton.disabled}
                />
              </PurchaseSummaryCard>
              </div>
              <div className={style.shieldRotateIcon} aria-hidden="true">
                <i>
                  <Image
                    src={`https://${NEXT_IMAGE_BASE_URL}/v4/icons/shieldPrimaryLargeIcon.svg`}
                    width={141}
                    height={167}
                    alt=""
                  />
                </i>
              </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {modals}
    </>
  );
}
