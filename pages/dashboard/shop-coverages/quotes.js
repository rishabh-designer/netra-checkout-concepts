import React, { useState } from "react";
import Head from "next/head";
import Image from "next/image";
import { useRouter } from "next/router";
import { useContext } from "react";
import { usePurchaseFlow } from "@/ContextAPI/PurchaseFlowContext";
import StateContext from "@/StateContext";

import { Form, Modal } from "react-bootstrap";

import DashboardHeader from "@/component/new-components/DashboardHeader";
import NavigationBar from "@/component/new-components/NavigationBar";
import PoliciesOverview from "@/component/new-components/PoliciesOverview";
import DashboardPermissionGate from "@/component/auth/DashboardPermissionGate";
import QuotesPage from "../../quotes";
import PurchaseFlowLeft from "@/component/PurchaseFlow/PurchaseFlowLeft";
import ButtonItem from "@/component/v3/Button";
import ShopCoverageQuoteSelectedModal from "@/component/new-components/ShopCoverageQuoteSelectedModal";
import PurchaseSummaryCard from "@/component/v4/PurchaseSummaryCard";

import ArrowRight from "@/component/v3/Icons/ArrowRight";
import IconInfo from "@/component/BIDashboard/Icons/IconInfo";
import { PERMISSION } from "@/utils";

import dashboardStyle from "../DashboardPage.module.css";
import purchaseSummaryStyles from "@/component/v4/PurchaseSummaryCard/style.module.css";
import styles from "./ShopCoverageQuotes.module.css";
import ArrowLeft from "@/component/v3/Icons/ArrowLeft";

export default function ShopCoverageQuotes() {
  const router = useRouter();
  const { currentProduct, insurerQuote, selectedQuote } =
    useContext(StateContext);
  const [showPurchaseFlow, setShowPurchaseFlow] = useState(false);
  const [showQuoteSelectedModal, setShowQuoteSelectedModal] = useState(false);
  const [selectedQuoteCard, setSelectedQuoteCard] = useState(null);
  const [isPolicyInfoOpen, setIsPolicyInfoOpen] = useState(false);
  const [showPurchaseSummary, setShowPurchaseSummary] = useState(false);

  const {
    currentStep,
    goToNextStep,
    isContinueDisabled,
    STEP_CONSTANTS,
    isLoading,
    isWorkerDetailsChanged,
    isReviewConfirmed,
    setIsReviewConfirmed,
    orderSummaryData,
    resetFlow,
  } = usePurchaseFlow();

  const renderCost = (cost) => {
    if (!Number.isFinite(cost)) return "-";
    return cost.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const totalCost =
    orderSummaryData?.total_premium ?? selectedQuote?.premium * 1.18;
  const premiumAmount = Number(orderSummaryData?.premium ?? selectedQuote?.premium ?? 0);
  const gstAmount = Number(
    orderSummaryData?.gst ?? (premiumAmount > 0 ? totalCost - premiumAmount : 0),
  );
  const insurerName =
    selectedQuote?.insurer?.fullName ||
    selectedQuote?.insurer?.name ||
    "Insurer";
  const insurerImage = selectedQuote?.insurer?.image || "";

  const handleShopCoverageGetQuote = ({ object, quote_uuid }) => {
    setSelectedQuoteCard({ ...object, quote_uuid });
    setShowQuoteSelectedModal(true);
  };

  const handleClosePurchaseFlow = () => {
    setShowPurchaseSummary(false);
    setShowPurchaseFlow(false);
    resetFlow();
  };

  return (
    <>
      <Head>
        <title>Quotes | BimaKavach</title>
        <meta name="description" content="" />
        <meta name="robots" content="noindex" />
      </Head>
      <main className={dashboardStyle.dashboardPage}>
        <DashboardHeader />
        <NavigationBar />
        <DashboardPermissionGate activeMenu={PERMISSION.SHOP_COVERAGE}>
          <PoliciesOverview
            icon={
              currentProduct?.image ? (
                <Image
                  src={currentProduct.image}
                  width={44}
                  height={44}
                  alt={currentProduct?.name || "Product"}
                />
              ) : null
            }
            title={currentProduct?.name || "Quotes"}
            description={currentProduct?.description || ""}
            breadcrumbLabel="QUOTES"
            metrics={[
              { label: "Total Quotes", value: insurerQuote?.length || 0 },
              {
                label: "Immediate Purchase",
                value: (insurerQuote || []).filter(
                  (item) => item?.isImmediatePurchaseAvailable,
                ).length,
              },
            ]}
            backAction={{
              onClick: () => router.back(),
              icon: <ArrowLeft />,
              ariaLabel: "Back to documents",
            }}
            actions={[
              {
                label: "Talk to an Expert",
                variant: "outline",
                modalType: "contact-support",
              },
            ]}
          />
          <div
            className={`${styles.quotesBlock} ${isPolicyInfoOpen ? styles.quotesBlockPolicyInfoOpen : ""}`}
          >
            <div className={styles.container}>
              <div className={styles.quotesContent}>
                <QuotesPage
                  hideHeader={true}
                  from="shop-coverages"
                  onImmediatePurchase={() => setShowPurchaseFlow(true)}
                  onShopCoverageGetQuote={handleShopCoverageGetQuote}
                  onPolicyInfoToggle={setIsPolicyInfoOpen}
                  onEmptyQuoteSelection={() => {
                    setSelectedQuoteCard(null);
                    setShowQuoteSelectedModal(true);
                  }}
                />
              </div>
            </div>
          </div>
        </DashboardPermissionGate>
      </main>

      <Modal
        show={showPurchaseFlow}
        onHide={handleClosePurchaseFlow}
        centered
        size="lg"
        dialogClassName={styles.purchaseFlowDialog}
        contentClassName={styles.purchaseFlowContent}
      >
        <Modal.Body className={styles.purchaseFlowBody}>
          <div className={styles.purchaseFlowScroll}>
            <PurchaseFlowLeft
              quoteUuid={
                Array.isArray(router.query.quote_uuid)
                  ? router.query.quote_uuid[0]
                  : router.query.quote_uuid
              }
              companyUuid={
                Array.isArray(router.query.company_uuid)
                  ? router.query.company_uuid[0]
                  : router.query.company_uuid
              }
              onBackToQuotes={handleClosePurchaseFlow}
              fixedHeader={true}
              headerClassName={styles.purchaseFlowHeader}
              className={styles.purchaseFlowLeftModal}
            />
          </div>
          {showPurchaseSummary && (
            <button
              type="button"
              className={styles.purchaseSummaryBackdrop}
              onClick={() => setShowPurchaseSummary(false)}
              aria-label="Close purchase summary"
            />
          )}
          <div className={styles.purchaseFlowFooter}>
            {currentStep === STEP_CONSTANTS.REVIEW && (
              <div className={styles.purchaseFlowFooterDisclaimer}>
                <Form.Check
                  id="payment-confirm-checkbox"
                  label="I confirm all details provided are correct. I understand the broker is not responsible for policy creation errors, as this depends on the insurance company."
                  name="paymentConfirm"
                  type="checkbox"
                  checked={!!isReviewConfirmed}
                  onChange={() => setIsReviewConfirmed(!isReviewConfirmed)}
                  className={purchaseSummaryStyles.disclaimerCheck}
                />
              </div>
            )}

            <div className={styles.purchaseFlowFooterRow}>
              <div className={styles.purchaseFlowFooterLeft}>
                {showPurchaseSummary && (
                  <div className={styles.purchaseSummaryPopout}>
                    <div
                      className={`${purchaseSummaryStyles.prchsSmmryCol} ${styles.purchaseSummaryCard} ${styles.purchaseSummaryCardOpen}`}
                    >
                      <div className={purchaseSummaryStyles.prchsSmmryBdy}>
                        <div className={purchaseSummaryStyles.prchsSmmryInsurer}>
                          {insurerImage ? (
                            <i>
                              <Image
                                src={insurerImage}
                                width={96}
                                height={36}
                                alt={insurerName}
                              />
                            </i>
                          ) : null}
                          <span className="font18-b text-secondary">
                            {insurerName}
                          </span>
                        </div>
                        <div className={styles.purchaseSummaryBody}>
                          <h4 className="font24-b text-secondary">
                            Price Details
                          </h4>
                          <ul className={styles.purchaseSummaryList}>
                            <li>
                              <span className="font16-m text-gray-light">
                                Premium
                              </span>
                              <strong className="font18-b text-secondary">
                                ₹{renderCost(premiumAmount)}
                              </strong>
                            </li>
                            <li>
                              <span className="font16-m text-gray-light">
                                GST (18%)
                              </span>
                              <strong className="font18-b text-secondary">
                                ₹{renderCost(gstAmount)}
                              </strong>
                            </li>
                            <li className={styles.purchaseSummaryTotal}>
                              <span className="font18-m text-secondary">
                                Total Cost
                              </span>
                              <strong className="font28-b text-green">
                                ₹{renderCost(totalCost)}
                              </strong>
                            </li>
                          </ul>
                        </div>
                      </div>
                      <div
                        className={`${purchaseSummaryStyles.prchsSmmryFtr} ${styles.purchaseSummaryFooter}`}
                      >
                        <span className="font24-b text-secondary">
                          Purchase Summary
                        </span>
                        <button
                          type="button"
                          className={styles.purchaseSummaryClose}
                          onClick={() => setShowPurchaseSummary(false)}
                          aria-label="Close purchase summary"
                        >
                          <span>&times;</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div
                  className={`${purchaseSummaryStyles.prchsSmmryCol} ${styles.purchaseSummaryCard} ${
                    showPurchaseSummary ? styles.purchaseSummaryCardHidden : ""
                  }`}
                >
                  <button
                    type="button"
                    className={styles.purchaseSummaryPreview}
                    onClick={() => setShowPurchaseSummary((prev) => !prev)}
                    aria-expanded={showPurchaseSummary}
                    aria-label="Toggle purchase summary"
                  >
                    <div className={styles.purchaseSummaryPreviewLeft}>
                      {insurerImage ? (
                        <span className={styles.purchaseSummaryPreviewLogo}>
                          <Image
                            src={insurerImage}
                            width={88}
                            height={32}
                            alt={insurerName}
                          />
                        </span>
                      ) : null}
                      <span className="font16-b text-secondary">
                        {insurerName}
                      </span>
                    </div>
                    <div className={styles.purchaseSummaryPreviewRight}>
                      <span className="font14-m text-gray-light">
                        Total Cost
                      </span>
                      <strong className="font18-b text-secondary">
                        ₹{renderCost(totalCost)}
                      </strong>
                      <span className={styles.totalCostInfoButton}>
                        <IconInfo />
                      </span>
                    </div>
                  </button>
                </div>
              </div>

              <div className={styles.purchaseFlowFooterAction}>
                <ButtonItem
                  id="purchase-flow-confirm-and-continue-btn"
                  title={
                    isWorkerDetailsChanged &&
                      currentStep === STEP_CONSTANTS.PROJECT_DETAILS
                      ? "Update"
                      : currentStep === STEP_CONSTANTS.REVIEW
                        ? "Make Payment"
                        : "Save & Continue"
                  }
                  size="big"
                  isFontNormal={true}
                  variante={
                    currentStep === STEP_CONSTANTS.REVIEW ? "orange" : "voilot"
                  }
                  rightIcon={<ArrowRight />}
                  onClick={goToNextStep}
                  className="w-100"
                  loading={isLoading}
                  disabled={isLoading || isContinueDisabled}
                />
              </div>
            </div>
          </div>
          <div className={styles.purchaseSummaryMobile}>
            <PurchaseSummaryCard>
              <ButtonItem
                id="purchase-flow-confirm-and-continue-btn-mobile"
                title={
                  isWorkerDetailsChanged &&
                    currentStep === STEP_CONSTANTS.PROJECT_DETAILS
                    ? "Update"
                    : currentStep === STEP_CONSTANTS.REVIEW
                      ? "Make Payment"
                      : "Save & Continue"
                }
                size="big"
                isFontNormal={true}
                variante={
                  currentStep === STEP_CONSTANTS.REVIEW ? "orange" : "voilot"
                }
                rightIcon={<ArrowRight />}
                onClick={goToNextStep}
                className="w-100"
                loading={isLoading}
                disabled={isLoading || isContinueDisabled}
              />
            </PurchaseSummaryCard>
          </div>
        </Modal.Body>
      </Modal>
      
      <ShopCoverageQuoteSelectedModal
        show={showQuoteSelectedModal}
        handleClose={() => setShowQuoteSelectedModal(false)}
        selectedQuoteCard={selectedQuoteCard}
        currentProduct={currentProduct}
      />
    </>
  );
}
