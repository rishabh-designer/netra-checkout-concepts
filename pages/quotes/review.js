import React, { useContext, useEffect, useState } from "react";
import Head from "next/head";
import Image from "next/image";
import { Future_Generali_India_Insurance_Quote, WC_PROPOSAL } from "@/utils";
import StateContext from "@/StateContext";
import { useRouter, useSearchParams } from "next/navigation";

import { Container, Row, Col } from "react-bootstrap";

import HeaderPlain from "@/component/v3/HeaderPlain";
import FooterPlain from "@/component/v3/FooterPlain";

import ButtonItem from "@/component/v3/Button";
import ReviewCardHeading from "@/component/v3/PaymentElements/ReviewCardHeading";
import ReviewHeadingTag from "@/component/v3/PaymentElements/ReviewHeadingTag";
import ReviewPolicyCard from "@/component/v3/PaymentElements/ReviewPolicyCard";
import ReviewUserDetails from "@/component/v3/PaymentElements/ReviewUserDetails";
import ReviewInfoCard from "@/component/v3/PaymentElements/ReviewInfoCard";
import ExclusiveTag from "@/component/v3/PaymentElements/ExclusiveTag";

import ArrowLeft from "@/component/v3/Icons/ArrowLeft";
import ReviewConfirmModal from "@/component/v3/Modal/ReviewConfirmModal";
import { initiateFuturePayment } from "@/services/paymentService";
import InsureFailurePopup from "@/component/v3/PaymentElements/InsureFailurePopup";

export default function ReviewSummary() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const quote_uuid = searchParams.get("quote_uuid");
  const company_uuid = searchParams.get("company_uuid");
  const [loading, setLoading] = useState(false);
  const {
    currentClient,
    selectedQuote,
    setSelectedQuote,
    currentProduct,
    setCurrentClient,
  } = useContext(StateContext);

  const [showReviewConfirm, setShowReviewConfirm] = useState(false);

  const handleCloseReviewConfirm = () => {
    setShowReviewConfirm(false);
  };

  const handleShowReviewConfirm = () => setShowReviewConfirm(true);

  const handleSubmitReviewConfirm = ({ isEmailVerified }) => {
    setShowReviewConfirm(false);
    goToWCProposal({ isEmailVerified });
  };

  useEffect(() => {
    let _selected_quote = sessionStorage.getItem("_selected_quote");

    if (_selected_quote) {
      setSelectedQuote(JSON.parse(_selected_quote));
    }
  }, []);

  const goToWCProposal = async ({ isEmailVerified }) => {
    setLoading(true);
    if (
      !isEmailVerified &&
      (!currentClient?.isEmailVerified || !currentClient?.email)
    ) {
      setLoading(false);
      handleShowReviewConfirm();
    } else if (
      Future_Generali_India_Insurance_Quote ===
      selectedQuote?.insurer?.leadSchemaName
    ) {
      const res = await initiateFuturePayment({
        quote_item_uuid: selectedQuote.quote_item_uuid,
      });
      if (res && res?.transaction_id) {
        router.push(
          `/quotes/order-summary?quote_uuid=${quote_uuid}&_t_id=${res.transaction_id}&_p=${res.proposal_number}&_c=${res.checksum}`
        );
        sessionStorage.setItem("_orderSummaryData", JSON.stringify(res));
      } else {
        setLoading(false);
      }
    } else if (
      currentProduct.shortName === "WC" &&
      WC_PROPOSAL.includes(selectedQuote?.insurer?.leadSchemaName)
    ) {
      router.push(
        `/quotes/wc-proposal?quote_uuid=${quote_uuid}&company_uuid=${company_uuid}&quote_item_uuid=${selectedQuote?.quote_item_uuid}`
      );
    } else if (
      currentProduct.shortName === "MOP" &&
      WC_PROPOSAL.includes(selectedQuote?.insurer?.leadSchemaName)
    ) {
      router.push(
        `/quotes/kyc?quote_uuid=${quote_uuid}&quote_item_uuid=${selectedQuote?.quote_item_uuid}&company_uuid=${company_uuid}`
      );
    } else {
      router.push(`/thank-you`);
    }
    setLoading(false);
  };

  const [showAlertPolicy, setShowAlertPolicy] = useState(false);

  const handleShowAlertPolicy = () => {
    setShowAlertPolicy(true);
  };

  const handleCloseAlertPolicy = () => {
    setShowAlertPolicy(false);
  };

  return (
    <>
      <Head>
        <title>Review Summary | BimaKavach</title>
        <meta name="description" content="" />
        <meta name="robots" content="noindex" />
      </Head>
      <HeaderPlain talkExpert />
      <section className="reviewSmmryBlock">
        <Container>
          <Row>
            {/* Left Side */}
            <Col lg={6}>
              <div className="pt-4 pb-lg-4 pb-xl-5">
                <ButtonItem
                  id="review-back-to-quotes-btn"
                  title="Back to quotes"
                  variante="ghost"
                  size="small"
                  leftIcon={<ArrowLeft />}
                  onClick={() => {
                    router.back();
                  }}
                />
                <div className="d-lg-none">
                  <ReviewCardHeading
                    title="Review Summary"
                    border={true}
                    customClass="my-4"
                  />
                  <Row className="g-3 align-items-center">
                    <Col>
                      <Image
                        src={selectedQuote?.insurer?.image}
                        width={150}
                        height={32}
                        alt={selectedQuote?.insurer?.name}
                        style={{ width: "auto" }}
                      />
                    </Col>
                    <Col xs="auto">
                      {selectedQuote.isImmediatePurchaseAvailable && (
                        <ExclusiveTag title="Exclusive Quote" />
                      )}
                    </Col>
                  </Row>
                </div>
                <ReviewCardHeading
                  description="Thank you for choosing your quote. Please Verify your mail address and double-check your details as these cannot be edited after the purchase of your Policy."
                  customClass="mt-4 mt-xl-5 mb-4"
                />
                {/* Your Details Card */}
                <ReviewUserDetails />
                <ReviewInfoCard customClass="mt-4" />
              </div>
            </Col>
            <Col lg={1} className="d-none d-lg-flex">
              <hr
                className="h-100 my-0 mx-auto"
                style={{
                  backgroundColor: "var(--lightExtraDarkBg)",
                  width: "1px",
                  opacity: "1",
                }}
              />
            </Col>
            {/* Right Side - Review Summary */}
            <Col lg={5}>
              <div className="py-4 pb-xl-5">
                <div className="d-none d-lg-block">
                  <ReviewCardHeading
                    title="Review Summary"
                    border={true}
                    customClass="mt-lg-4 mt-xl-5 pt-lg-4 pt-xl-5 mb-4"
                  />
                  <ReviewHeadingTag
                    title={`This Policy will be an <span>INSTANT PURCHASE <i className="blinking"><InstantIcon /></i></span>`}
                    customClass="mb-4"
                  />
                </div>
                {/* Policy Card For Review */}
                <ReviewPolicyCard />
                <Row>
                  <Col md={12}>
                    <ButtonItem
                      id="confirm-and-continue-btn"
                      title="Confirm and Continue"
                      size="medium"
                      loading={loading}
                      onClick={goToWCProposal}
                      className="w-100"
                    />
                  </Col>
                </Row>
              </div>
            </Col>
          </Row>
        </Container>
        <FooterPlain />
      </section>
      <ReviewConfirmModal
        show={showReviewConfirm}
        handleClose={handleCloseReviewConfirm}
        handleSubmit={handleSubmitReviewConfirm}
      />
      <InsureFailurePopup
        show={showAlertPolicy}
        handleClose={handleCloseAlertPolicy}
      />
    </>
  );
}
