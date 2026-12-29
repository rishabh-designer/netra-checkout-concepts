import React, { useContext, useEffect, useState } from "react";
import Head from "next/head";
import StateContext from "@/StateContext";
import { useRouter, useSearchParams } from "next/navigation";
import {
  saveCompanyDetails,
  fileUploadCompanyDocuments,
  getCompanyDetailsByUUID,
  updateCompanyDetails,
} from "@/services/paymentService";
import { getQuotesByUUID } from "@/services/productService";
import { toast } from "react-toastify";

import { Container, Row, Col, Form, FloatingLabel } from "react-bootstrap";

import HeaderPlain from "@/component/v3/HeaderPlain";
import FooterPlain from "@/component/v3/FooterPlain";

import ButtonItem from "@/component/v3/Button";
import ReviewCardHeading from "@/component/v3/PaymentElements/ReviewCardHeading";
import OrderFormCard from "@/component/v3/PaymentElements/OrderFormCard";
import FloatInput from "@/component/v3/FormElements/FloatInput";
import OrderSummaryCard from "@/component/v3/PaymentElements/OrderSummaryCard";

import ArrowLeft from "@/component/v3/Icons/ArrowLeft";
import UploadIcon from "@/component/v3/Icons/UploadIcon";
import CloseIcon from "@/component/v3/Icons/CloseIcon";

import form from "@/assets/css/form.module.css";
import orderFormStyle from "@/component/v3/PaymentElements/OrderFormCard/style.module.css";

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
  const [error, setError] = useState(false);
  const [invalid, setInvalid] = useState({});
  const [quoteDetails, setQuoteDetails] = useState({});

  useEffect(() => {
    const quote = JSON.parse(sessionStorage.getItem("selectedQuote"));
    if (quote) {
      setQuoteDetails(quote);
    }
  }, []);

  useEffect(() => {
    getCompanyDetails();

    let _orderSummaryData = sessionStorage.getItem("_orderSummaryData");

    if (_orderSummaryData) {
      setOrderSummaryData(JSON.parse(_orderSummaryData));
    }
  }, [currentClient?.company_uuid]);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location?.hostname) {
      setHostname(window.location.hostname);
    }
  }, []);

  useEffect(() => {
    (async () => {
      if (quote_uuid && !selectedQuote?.id) {
        const data = await getQuotesByUUID({ quote_uuid });
        if (data && (data?.quotes?.length || data?.noQuotes?.length)) {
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

  const saveDetails = async () => {
    return await saveCompanyDetails({
      ...companyDetails,
      company_uuid: currentClient?.company_uuid,
      ckyc_id: null,
    });
  };

  const updateDetails = async () => {
    return await updateCompanyDetails({
      ...companyDetails,
      company_uuid: currentClient?.company_uuid,
      ckyc_id: null,
    });
  };

  const handleFileUpload = async (files, fileType) => {
    if (files?.length) {
      const file = files[0];
      setFileName({ ...fileName, [fileType]: file.name });
      const formData = new FormData();
      formData.append("file", file);
      formData.append("fieldName", fileType);
      formData.append("company_uuid", currentClient.company_uuid);

      const res = await fileUploadCompanyDocuments(formData);
      if (res) {
        setCompanyDetails({
          ...companyDetails,
          [fileType]: res.imageUrl,
        });
        setFileUploadStatus("success");
        toast.success("Uploaded!");
      } else {
        setFileUploadStatus("error");
        toast.error("Failed!");
      }
    }
  };

  const removeFile = (fileType) => {
    setFileName({ ...fileName, [fileType]: null });
    setCompanyDetails({ ...companyDetails, [fileType]: null });
  };

  const isValidGSTIN = (gstNo) => {
    const gstinRegex =
      /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    return gstinRegex.test(gstNo);
  };

  const isValidPAN = (panNo) => {
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    return panRegex.test(panNo);
  };

  const handleChange = (e, field) => {
    const value = e.target.value.toUpperCase();
    setCompanyDetails({ ...companyDetails, [field]: value });

    if (field === "gst_no" && !isValidGSTIN(value)) {
      setInvalid((prev) => ({ ...prev, gst_no: true }));
    } else if (field === "gst_no") {
      setInvalid((prev) => ({ ...prev, gst_no: false }));
    }

    if (field === "pan_no" && !isValidPAN(value)) {
      setInvalid((prev) => ({ ...prev, pan_no: true }));
    } else if (field === "pan_no") {
      setInvalid((prev) => ({ ...prev, pan_no: false }));
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    const {
      address,
      place_of_incorporation,
      pincode,
      gst_file,
      pan_card,
      gst_no,
      pan_no,
    } = companyDetails;
    if (
      !address ||
      !place_of_incorporation ||
      !gst_no ||
      !pan_no ||
      !pincode
      // || !gst_file
      // || !pan_card
    ) {
      setError(true);
      setLoading(false);
      return;
    }

    if (pincode.length !== 6) {
      setInvalid({ pincode: true });
      toast.error("Please enter a valid 6-digit Pin Code");
      setLoading(false);
      return;
    }

    if (!isValidGSTIN(gst_no)) {
      setInvalid({ gst_no: true });
      toast.error("Invalid GSTIN");
      setLoading(false);
      return;
    }

    if (!isValidPAN(pan_no)) {
      setInvalid({ pan_no: true });
      toast.error("Invalid PAN Number");
      setLoading(false);
      return;
    }

    // // Check if PAN is part of GST
    // const panFromGst = gst_no.substring(2, 12);
    // if (pan_no !== panFromGst) {
    //   setInvalid({ gst_no: true, pan_no: true });
    //   toast.error("PAN number does not match with GSTIN");
    //   return;
    // }

    setError(false);
    setInvalid({});

    if (companyDetails?.id) {
      await updateDetails();
    } else await saveDetails();

    if (orderSummaryData?.payment_bypass) {
      router.push(`/payment-status?transaction_id=${transaction_id}`);
    } else {
      const form = document.getElementById("fggeneral_from");
      if (form) {
        form.submit();
        setLoading(false);
      } else {
        setLoading(false);
      }
    }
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
                <div className="d-none d-lg-block">
                  <ReviewCardHeading
                    title="Your KYC Details"
                    size="medium"
                    customClass="my-4"
                  />
                </div>
                <div className="d-lg-none">
                  <ReviewCardHeading
                    title="Your KYC Details"
                    size="medium"
                    border={true}
                    customClass="my-4"
                  />
                </div>
                <OrderFormCard>
                  <div className={form.commonForm}>
                    <Form id="KYCDetailsForm">
                      {isCYKYCValue ? (
                        <>
                          <ReviewCardHeading
                            description="Please upload an image or a PDF file of your PAN Card and your GST Certificate."
                            customClass="mb-4"
                          />
                          <Row className="g-3 mb-4">
                            <Col lg={6}>
                              <FloatInput
                                name="GST_ID"
                                label="GSTIN"
                                type="text"
                                value={companyDetails.gst_no}
                                onChange={(e) => handleChange(e, "gst_no")}
                                isInvalid={
                                  invalid.gst_no ||
                                  (error && !companyDetails?.gst_no)
                                }
                                errors={
                                  invalid.gst_no &&
                                  "Please write correct GST Number"
                                }
                              />
                            </Col>
                            <Col lg={6}>
                              <Form.Group controlId="formGSTFile">
                                {fileName.gst_file ? (
                                  <div className={`${form.formFileDisplay}`}>
                                    <label>
                                      <span>{fileName.gst_file}</span>{" "}
                                      <i onClick={() => removeFile("gst_file")}>
                                        <CloseIcon />
                                      </i>
                                    </label>
                                  </div>
                                ) : (
                                  <div className={`${form.formFileGroup}`}>
                                    <Form.Control
                                      className={`${form.formFileInput}`}
                                      type="file"
                                      onChange={(e) => {
                                        handleFileUpload(
                                          e.target.files,
                                          "gst_file"
                                        );
                                      }}
                                      accept=".pdf, .png, .jpg, .jpeg, .gif, .bmp, .tiff, .svg, .webp"
                                    />
                                    <Form.Label htmlFor="formGSTFile">
                                      Upload here
                                      <i>
                                        <UploadIcon />
                                      </i>
                                    </Form.Label>
                                  </div>
                                )}
                                {/* <div className={`${form.formFileInfo}`}>
                                  <p>Upload your file in a PDF format and under 2MB</p>
                                </div> */}
                              </Form.Group>
                            </Col>
                          </Row>
                          <Row className="g-3">
                            <Col lg={6}>
                              <FloatInput
                                name="PAN_No"
                                label="Company PAN Card Number"
                                type="text"
                                value={companyDetails.pan_no}
                                onChange={(e) => handleChange(e, "pan_no")}
                                isInvalid={
                                  invalid.pan_no ||
                                  (error && !companyDetails?.pan_no)
                                }
                                errors={
                                  invalid.pan_no &&
                                  "Please write correct PAN Number"
                                }
                              />
                            </Col>
                            <Col lg={6}>
                              <Form.Group controlId="formPanCard">
                                {fileName.pan_card ? (
                                  <div className={`${form.formFileDisplay}`}>
                                    <label>
                                      <span>{fileName.pan_card}</span>{" "}
                                      <i onClick={() => removeFile("pan_card")}>
                                        <CloseIcon />
                                      </i>
                                    </label>
                                  </div>
                                ) : (
                                  <div className={`${form.formFileGroup}`}>
                                    <Form.Control
                                      className={`${form.formFileInput}`}
                                      type="file"
                                      onChange={(e) => {
                                        handleFileUpload(
                                          e.target.files,
                                          "pan_card"
                                        );
                                      }}
                                      accept=".pdf, .png, .jpg, .jpeg, .gif, .bmp, .tiff, .svg, .webp"
                                    />
                                    <Form.Label htmlFor="formPanCard">
                                      Upload here
                                      <i>
                                        <UploadIcon />
                                      </i>
                                    </Form.Label>
                                  </div>
                                )}
                                {/* <div className={`${form.formFileInfo}`}>
                                  <p>Upload your file in a PDF format and under 2MB</p>
                                </div> */}
                              </Form.Group>
                            </Col>
                          </Row>
                          {/* <div className={`my-4 ${orderFormStyle.divider}`}>
                            <span>or</span>
                          </div>
                          <div className={orderFormStyle.btnLink}>
                            <span onClick={handleCYKYC}>
                              Verify with CYKYC Instead
                            </span>
                          </div> */}
                        </>
                      ) : (
                        <>
                          <ReviewCardHeading
                            description="If you have a CKYC Number, skip this step and provide your CKYC Number below."
                            customClass="mb-4"
                          />
                          <Row className="g-3 align-items-center">
                            <Col>
                              <FloatInput
                                name="CKYC_ID"
                                label="CKYC ID"
                                type="text"
                              />
                            </Col>
                            <Col md="auto">
                              <ButtonItem
                                id="CKYC-verify-btn"
                                title="Verify"
                                type="button"
                                variante="secondary"
                                size="medium"
                                btnStyle={{ minWidth: "160px", height: "56px" }}
                                onClick={() => {}}
                              />
                            </Col>
                          </Row>
                          <div className={`my-4 ${orderFormStyle.divider}`}>
                            <span>or</span>
                          </div>
                          <div className={orderFormStyle.btnLink}>
                            <span onClick={handleCYKYC}>
                              Verify with GSTIN and Company Pan Card Instead
                              Instead
                            </span>
                          </div>
                        </>
                      )}
                    </Form>
                  </div>
                </OrderFormCard>
                <div className="d-none d-lg-block">
                  <ReviewCardHeading
                    title="Company Registration Details"
                    description="Please fill in these final details in order to secure your business with your new policy."
                    size="medium"
                    customClass="my-4"
                  />
                </div>
                <div className="d-lg-none">
                  <ReviewCardHeading
                    title="Company Registration Details"
                    size="medium"
                    border={true}
                    customClass="mt-4 mb-2"
                  />
                  <ReviewCardHeading
                    description="Please fill in these final details in order to secure your business with your new policy."
                    size="medium"
                    customClass="mb-4"
                  />
                </div>
                <OrderFormCard>
                  <div className={form.commonForm}>
                    <Form id="companyRegistrationForm">
                      <FloatInput
                        name="paymentAddress"
                        label="Address"
                        type="text"
                        required={true}
                        value={companyDetails?.address}
                        onChange={(e) =>
                          setCompanyDetails({
                            ...companyDetails,
                            address: e.target.value,
                          })
                        }
                        isInvalid={error && !companyDetails?.address}
                        customClass="mb-4"
                      />
                      <FloatInput
                        name="paymentPincode"
                        label="Pincode"
                        type="number"
                        required={true}
                        value={companyDetails?.pincode}
                        onChange={(e) => {
                          if (e.target.value <= 999999)
                            setCompanyDetails({
                              ...companyDetails,
                              pincode: e.target.value,
                            });
                        }}
                        validationType="pincode"
                        customClass="mb-4"
                        isInvalid={
                          invalid.pincode || (error && !companyDetails?.pincode)
                        }
                      />
                      <FloatInput
                        name="paymentPlace"
                        label="Place of Incorporation"
                        type="text"
                        required={true}
                        value={companyDetails?.place_of_incorporation}
                        onChange={(e) => {
                          const sanitizedValue = e.target.value.replace(
                            /[^a-zA-Z\s]/g,
                            ""
                          );
                          setCompanyDetails({
                            ...companyDetails,
                            place_of_incorporation: sanitizedValue,
                          });
                        }}
                        isInvalid={
                          error && !companyDetails?.place_of_incorporation
                        }
                      />
                    </Form>
                  </div>
                </OrderFormCard>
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
                  iconOfInsurer={
                    selectedQuote?.insurer?.image ||
                    quoteDetails?.insurer?.image
                  }
                  nameOfInsurer={
                    selectedQuote?.insurer?.fullName ||
                    quoteDetails?.insurer?.fullName
                  }
                  iconOfProduct={currentProduct?.image}
                  nameOfProduct={currentProduct?.name}
                  productId={currentProduct?.id}
                  descriptionOfProduct={currentProduct?.description}
                  limitOfLiabilityOfProduct={limitOfLiabilityValue?.name}
                  annualTurnoverOfProduct={annualTurnoverValue?.name}
                  price={orderSummaryData?.net_premium}
                  gst={orderSummaryData?.gst}
                  total={orderSummaryData?.total_premium}
                >
                  <ButtonItem
                    id="make-payment-btn"
                    title="Make Payment"
                    type="button"
                    loading={loading}
                    onClick={handleSubmit}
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
