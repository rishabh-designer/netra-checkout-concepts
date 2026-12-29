import React, { useContext, useEffect, useState } from "react";
import Head from "next/head";
import StateContext from "@/StateContext";
import { useRouter, useSearchParams } from "next/navigation";
import {
  getCompanyDetailsByUUID,
  initiateCholaPayment,
  initiateMagmaPayment,
} from "@/services/paymentService";
import { getQuotesByUUID } from "@/services/productService";
import { toast } from "react-toastify";
import AdminIcon from "@/component/v3/Icons/AdminIcon";
import ArrowDown from "@/component/v3/Icons/ArrowDown";

import { Container, Row, Col } from "react-bootstrap";

import HeaderPlain from "@/component/v3/HeaderPlain";
import FooterPlain from "@/component/v3/FooterPlain";

import ButtonItem from "@/component/v3/Button";
import ReviewCardHeading from "@/component/v3/PaymentElements/ReviewCardHeading";
import OrderSummaryCard from "@/component/v3/PaymentElements/OrderSummaryCard";

import ArrowLeft from "@/component/v3/Icons/ArrowLeft";

import form from "@/assets/css/form.module.css";
import style from "@/component/v3/PaymentElements/ReviewUserDetails/style.module.css";
import { getSessionStorage, SessionItem } from "@/utils";
import { Magma_HDI_General_Insurance_Quote } from "../../utils";
import { DOCUMENT_TYPE } from "@/constant";
import dayjs from "dayjs";

export default function OrderSummary() {
  const router = useRouter();
  const {
    selectedQuote,
    currentClient,
    setSelectedQuote,
    currentProduct,
    limitOfLiabilityValue,
    annualTurnoverValue,
  } = useContext(StateContext);
  const [isVisible, setIsVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [orderSummaryData, setOrderSummaryData] = useState(null);
  const [fileName, setFileName] = useState({});
  const [fileUploadStatus, setFileUploadStatus] = useState("");
  const [hostname, setHostname] = useState("");

  const searchParam = useSearchParams();
  const transaction_id = searchParam.get("_t_id");
  const proposal_number = searchParam.get("_p");
  const checksum = searchParam.get("_c");
  const quote_uuid = searchParam.get("quote_uuid");

  const [isCYKYCValue, setCYKYCValue] = useState(true);

  const toggleVisibility = () => {
    setIsVisible(!isVisible);
  };

  const handleCYKYC = () => {
    setCYKYCValue((prevState) => !prevState);
  };

  const [companyDetails, setCompanyDetails] = useState({
    address: "",
    place_of_incorporation: "",
    pincode: "",
    ckyc_id: null,
    gst_no: "",
    pan_no: "",
    gst_file: null,
    pan_card: null,
  });
  const [soleProprietorDetails, setSoleProprietorDetails] = useState({
    salutation: "",
    gender: "",
    marital_status: "",
    occupation: "",
    dob: "",
    pan_number: "",
    sole_proprietor_documents: [],
  });
  const [error, setError] = useState(false);
  const [invalid, setInvalid] = useState({});
  const [isSoleProprietor, setIsSoleProprietor] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && window.sessionStorage) {
      const soleProprietor = sessionStorage.getItem("isSoleProprietor");
      setIsSoleProprietor(
        soleProprietor && soleProprietor !== "undefined"
          ? JSON.parse(soleProprietor)
          : false
      );
    }
  }, []);

  useEffect(() => {
    getCompanyDetails();

    if (getSessionStorage(SessionItem.SOLE_PROPRIETOR_DETAILS))
      setSoleProprietorDetails(
        getSessionStorage(SessionItem.SOLE_PROPRIETOR_DETAILS)
      );

    let _orderSummaryData = sessionStorage.getItem("_orderSummaryData");

    if (_orderSummaryData) {
      setOrderSummaryData(JSON.parse(_orderSummaryData));
    }
  }, [currentClient?.company_uuid]);

  useEffect(() => {
    if (window?.location?.hostname) {
      setHostname(window?.location?.hostname);
    }
  }, [window?.location?.hostname]);

  useEffect(() => {
    (async () => {
      if (quote_uuid && !selectedQuote.id) {
        const data = await getQuotesByUUID({ quote_uuid });
        if (
          data &&
          (data.quotes.length || data.noQuotes.length) &&
          data?.quote_details?.latest_selected_item_uuid
        ) {
          setInsurerQuote(data.quotes);
          setInsurerQuoteDetails(data.quote_details);
          setSelectedQuote(
            data.quotes.filter(
              (item) =>
                item.quote_item_uuid ===
                data.quote_details.latest_selected_item_uuid
            )[0]
          );
        }
      }
    })();
  }, [quote_uuid, selectedQuote]);

  const getCompanyDetails = async () => {
    if (currentClient?.company_uuid) {
      const res = await getCompanyDetailsByUUID(currentClient?.company_uuid);
      setCompanyDetails(res);
      setFileName({
        gst_file: res?.gst_file?.substring(res.gst_file.lastIndexOf("/") + 1),
        pan_card: res?.pan_card?.substring(res.pan_card.lastIndexOf("/") + 1),
      });
    }
  };

  const handleInitiatePayment = async (e) => {
    setLoading(true);
    if (
      Magma_HDI_General_Insurance_Quote ===
      selectedQuote?.insurer?.leadSchemaName
    ) {
      const res = await initiateMagmaPayment({
        quote_item_uuid: selectedQuote.quote_item_uuid,
        customerId: orderSummaryData.customerId,
      });
      setLoading(false);
      if (res && res.paymentUrl) {
        window.open(res.paymentUrl);
      }
    } else {
      const res = await initiateCholaPayment({
        quote_item_uuid: selectedQuote.quote_item_uuid,
        transaction_id: orderSummaryData.transaction_id,
      });
      if (res) {
        cholaPayment({
          order_id: res.order_id,
          txn_token: res.txn_token,
          mid: res.mid,
          amount: res.amount,
          paytm_payment_url: res.paytm_payment_url,
          // amount: res.total_premium,
        });
      } else {
        setLoading(false);
      }
    }
  };

  const cholaPayment = ({
    order_id,
    txn_token,
    mid,
    amount,
    paytm_payment_url,
  }) => {
    const script = document.createElement("script");
    script.type = "application/javascript";
    script.src = paytm_payment_url;
    script.crossOrigin = "anonymous";

    script.onload = () => {
      var config = {
        root: "",
        flow: "DEFAULT",
        data: {
          orderId: order_id,
          token: txn_token,
          tokenType: "TXN_TOKEN",
          amount: amount,
        },
        handler: {
          notifyMerchant: function (eventName, data) {
            console.log("notifyMerchant handler function called");
            console.log("eventName => ", eventName);
            console.log("data => ", data);
            // APP_CLOSED
            // CARD_TYPE_INFO
            // CONFIG_ERROR
            // DUPLICATE_PAYMENT
            // ELEMENT_NOT_AVAILABLE
            // FETCH_EMI_BANK_LIST_ERROR
            // FETCH_PAYMENT_OPTIONS_ERROR
            // HANDLER_ERROR
            // PAYMENT_ERROR
            // SESSION_EXPIRED
            if (
              eventName ===
              window?.Paytm?.CheckoutJS?.NOTIFY_MERCHANT_EVENTS?.APP_CLOSED
            ) {
              setLoading(false);
            }
          },
        },
      };
      if (window.Paytm && window.Paytm.CheckoutJS) {
        window.Paytm.CheckoutJS.onLoad(function excecuteAfterCompleteLoad() {
          // initialze configuration using init method
          window.Paytm.CheckoutJS.init(config)
            .then(function onSuccess() {
              console.log("success");
              // after successfully updating configuration, invoke JS Checkout
              window.Paytm.CheckoutJS.invoke();
            })
            .catch(function onError(error) {
              console.log("error");
              console.log("error => ", error);
            });
        });
      }
    };

    script.onerror = () => {
      console.error("Failed to load Paytm script");
    };

    document.body.appendChild(script);
  };

  return (
    <>
      <Head>
        <title>Order Summary | BimaKavach</title>
        <meta name="description" content="" />
        <meta name="robots" content="noindex" />
      </Head>
      <HeaderPlain talkExpert />
      <section className="orderSmmryBlock">
        <Container>
          <Row>
            <Col lg={6}>
              <div className="pt-4 pb-lg-4 pb-xl-5">
                <ButtonItem
                  id="back-to-review-btn"
                  title="Back to Review"
                  variante="ghost"
                  size="small"
                  leftIcon={<ArrowLeft />}
                  onClick={() => {
                    router.back();
                  }}
                />
                <ReviewCardHeading
                  description="Thank you for choosing your quote. Please Verify your mail address and double-check your details as these cannot be edited after the purchase of your Policy."
                  customClass="mt-4 mt-xl-5 mb-4"
                />
                {/* <ButtonItem
                  title="Download Quote Details"
                  variante="secondary"
                  size="medium"
                  leftIcon={<DownloadIcon />}
                  onClick={handleDownload}
                  className="w-auto mt-4"
                /> */}
                <div
                  className={`mt-3 ${style.reviewDtlCard} ${
                    isVisible ? style.reviewDtlCollapsedCard : ""
                  }`}
                >
                  <div className={style.reviewDtlHdr}>
                    <div className={style.reviewDtlTtl}>
                      <i>
                        <AdminIcon />
                      </i>
                      <h4>Your KYC Details </h4>
                    </div>
                    <span
                      className={style.reviewDtlActionBtn}
                      onClick={toggleVisibility}
                    >
                      <ArrowDown />
                    </span>
                  </div>
                  <div className={style.reviewDtlBody}>
                    <ul>
                      {/* Show GST NO if available */}
                      {companyDetails.gst_no && (
                        <li>
                          <span>GST NO</span>
                          <p>{companyDetails.gst_no}</p>
                        </li>
                      )}

                      {/* Show document details for sole proprietors */}
                      {isSoleProprietor &&
                        soleProprietorDetails?.sole_proprietor_documents
                          ?.length > 0 &&
                        soleProprietorDetails?.sole_proprietor_documents[
                          soleProprietorDetails?.sole_proprietor_documents
                            .length - 1
                        ]?.document_number && (
                          <li>
                            <span>
                              {soleProprietorDetails?.sole_proprietor_documents[
                                soleProprietorDetails?.sole_proprietor_documents
                                  .length - 1
                              ]?.document_type === DOCUMENT_TYPE.PASSPORT
                                ? "Passport Number"
                                : soleProprietorDetails
                                    ?.sole_proprietor_documents[
                                    soleProprietorDetails
                                      ?.sole_proprietor_documents.length - 1
                                  ]?.document_type === DOCUMENT_TYPE.AADHAR_CARD
                                ? "Aadhaar Number"
                                : soleProprietorDetails
                                    ?.sole_proprietor_documents[
                                    soleProprietorDetails
                                      ?.sole_proprietor_documents.length - 1
                                  ]?.document_type ===
                                  DOCUMENT_TYPE.DRIVING_LICENSE
                                ? "Driving License Number"
                                : "Voter ID Number"}
                            </span>
                            <p>
                              {
                                soleProprietorDetails
                                  ?.sole_proprietor_documents[
                                  soleProprietorDetails
                                    ?.sole_proprietor_documents.length - 1
                                ]?.document_number
                              }
                            </p>
                          </li>
                        )}

                      {/* Show PAN Number */}
                      {(isSoleProprietor
                        ? soleProprietorDetails?.pan_number
                        : companyDetails.pan_no) && (
                        <li>
                          <span>PAN Number</span>
                          <p>
                            {isSoleProprietor
                              ? soleProprietorDetails?.pan_number
                              : companyDetails.pan_no}
                          </p>
                        </li>
                      )}

                      {/* Show Address */}
                      {(companyDetails.address || companyDetails.pincode) && (
                        <li>
                          <span>Address</span>
                          <p>
                            {`${companyDetails.address}${
                              companyDetails.pincode
                                ? ` (${companyDetails.pincode})`
                                : ""
                            }`}
                          </p>
                        </li>
                      )}

                      {/* Show DOB for sole proprietors */}
                      {isSoleProprietor && soleProprietorDetails?.dob && (
                        <li>
                          <span>DOB</span>
                          <p>
                            {dayjs(soleProprietorDetails?.dob).format(
                              "DD MMM, YYYY"
                            )}
                          </p>
                        </li>
                      )}

                      {/* Show Place of Incorporation */}
                      {companyDetails.place_of_incorporation && (
                        <li>
                          <span>Place of Incorporation</span>
                          <p>{companyDetails.place_of_incorporation}</p>
                        </li>
                      )}

                      {/* Show Date of Incorporation */}
                      {companyDetails.incorporation_date && (
                        <li>
                          <span>Date of Incorporation</span>
                          <p>
                            {dayjs(companyDetails?.incorporation_date).format(
                              "DD MMM, YYYY"
                            )}
                          </p>
                        </li>
                      )}

                      {/* Additional Sole Proprietor Details */}
                      {isSoleProprietor &&
                        soleProprietorDetails?.salutation && (
                          <li>
                            <span>Salutation</span>
                            <p>{soleProprietorDetails.salutation}</p>
                          </li>
                        )}

                      {isSoleProprietor && soleProprietorDetails?.gender && (
                        <li>
                          <span>Gender</span>
                          <p>{soleProprietorDetails.gender}</p>
                        </li>
                      )}

                      {isSoleProprietor &&
                        soleProprietorDetails?.marital_status && (
                          <li>
                            <span>Marital Status</span>
                            <p>{soleProprietorDetails.marital_status}</p>
                          </li>
                        )}

                      {isSoleProprietor &&
                        soleProprietorDetails?.occupation && (
                          <li>
                            <span>Occupation</span>
                            <p>{soleProprietorDetails.occupation}</p>
                          </li>
                        )}
                    </ul>
                  </div>
                </div>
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
            <Col lg={5}>
              <div className="py-4 pb-xl-5">
                <div className="d-none d-lg-block">
                  <ReviewCardHeading
                    title="Order Summary"
                    border={true}
                    customClass="mt-4 pt-5 mb-4"
                  />
                </div>
                <OrderSummaryCard
                  iconOfInsurer={selectedQuote?.insurer?.image}
                  nameOfInsurer={selectedQuote?.insurer?.fullName}
                  iconOfProduct={currentProduct?.image}
                  nameOfProduct={currentProduct?.name}
                  productId={currentProduct?.id}
                  descriptionOfProduct={currentProduct?.description}
                  limitOfLiabilityOfProduct={limitOfLiabilityValue?.name}
                  annualTurnoverOfProduct={annualTurnoverValue?.name}
                  price={orderSummaryData?.net_premium}
                  gst={orderSummaryData?.gst}
                  stamp_duty={orderSummaryData?.stamp_duty}
                  total={orderSummaryData?.total_premium}
                >
                  <ButtonItem
                    id="make-payment-btn"
                    title="Make Payment"
                    type="button"
                    loading={loading}
                    // onClick={handleSubmit}
                    onClick={handleInitiatePayment}
                    size="medium"
                    className="w-100 mt-4"
                  />
                  {error && (
                    <div className={`text-center mt-3 ${form.errorInfo}`}>
                      <p>
                        Please fill the required fields in order to make the
                        payment
                      </p>
                    </div>
                  )}
                </OrderSummaryCard>
                <form
                  name="fggeneral_from"
                  method="post"
                  action={orderSummaryData?.userDetails?.postUrl}
                  id="fggeneral_from"
                >
                  <input
                    type="hidden"
                    name="TransactionID"
                    ng-model="tId"
                    value={transaction_id}
                    autocomplete="off"
                  />
                  <input
                    type="hidden"
                    name="PaymentOption"
                    value={orderSummaryData?.payment_option}
                    autocomplete="off"
                  />
                  <input
                    type="hidden"
                    name="ResponseURL"
                    value={`https://${hostname}/payment-status/`}
                    autocomplete="off"
                  />
                  <input
                    type="hidden"
                    name="ProposalNumber"
                    value={proposal_number}
                    autocomplete="off"
                  />
                  <input
                    type="hidden"
                    name="PremiumAmount"
                    value={orderSummaryData?.total_premium}
                    autocomplete="off"
                  />
                  <input
                    type="hidden"
                    name="UserIdentifier"
                    value={orderSummaryData?.userDetails?.bkUserIdentifier}
                    autocomplete="off"
                  />
                  <input
                    type="hidden"
                    name="UserId"
                    value={orderSummaryData?.userDetails?.bkUserId}
                    autocomplete="off"
                  />
                  <input
                    type="hidden"
                    name="FirstName"
                    value={orderSummaryData?.userDetails?.firstName}
                    autocomplete="off"
                  />
                  <input
                    type="hidden"
                    name="LastName"
                    value={orderSummaryData?.userDetails?.lastName}
                    autocomplete="off"
                  />
                  <input
                    type="hidden"
                    name="Mobile"
                    value={orderSummaryData?.userDetails?.mobile}
                    autocomplete="off"
                  />
                  <input
                    type="hidden"
                    name="Email"
                    value={orderSummaryData?.userDetails?.email}
                    autocomplete="off"
                  />
                  <input
                    type="hidden"
                    name="CheckSum"
                    value={checksum}
                    autocomplete="off"
                  />
                  <button type="submit" id="submit_payment" className="d-none">
                    submit
                  </button>
                </form>
              </div>
            </Col>
          </Row>
        </Container>
        <FooterPlain />
      </section>
    </>
  );
}
