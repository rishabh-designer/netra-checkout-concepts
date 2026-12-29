import React, { useContext, useEffect, useState } from "react";

import { Offcanvas, Row, Col, Form } from "react-bootstrap";

import PlusIcon from "@/component/v3/Icons/PlusIcon";
import ArrowRight from "@/component/v3/Icons/ArrowRight";
import CloseIcon from "@/component/v3/Icons/CloseIcon";

import {
  saveCompanyDetails,
  fileUploadCompanyDocuments,
  getCompanyDetailsByUUID,
  updateCompanyDetails,
  initiateInsurerPayment,
} from "@/services/paymentService";
import { getQuotesByUUID } from "@/services/productService";
import { toast } from "react-toastify";

import ButtonItem from "@/component/v3/Button";
import ReviewCardHeading from "@/component/v3/PaymentElements/ReviewCardHeading";
import OrderFormCard from "@/component/v3/PaymentElements/OrderFormCard";
import FloatInput from "@/component/v3/FormElements/FloatInput";

import ArrowLeft from "@/component/v3/Icons/ArrowLeft";
import UploadIcon from "@/component/v3/Icons/UploadIcon";

import form from "@/assets/css/form.module.css";
import orderFormStyle from "@/component/v3/PaymentElements/OrderFormCard/style.module.css";
import style from "./style.module.css";
import StateContext from "@/StateContext";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import dayjs from "dayjs";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { TextField } from "@mui/material";
import StepsCard from "../../StepsCard";
import { isValidGST, isValidPAN } from "@/utils/validation";

export default function KYCStep(props) {
  const { show, handleClose } = props;
  const steps = ["Worker Details", "KYC Details"];
  const [activeStep, setActiveStep] = useState(2);
  const { currentClient, selectedQuote } = useContext(StateContext);

  const [loading, setLoading] = useState(false);
  const [fileName, setFileName] = useState({});
  const [fileUploadStatus, setFileUploadStatus] = useState("");
  const [hostname, setHostname] = useState("");

  const [companyDetails, setCompanyDetails] = useState({
    address: "",
    place_of_incorporation: "",
    pincode: "",
    ckyc_id: null,
    gst_no: "",
    pan_no: "",
    gst_file: null,
    pan_card: null,
    incorporation_date: "",
  });
  const [error, setError] = useState(false);
  const [invalid, setInvalid] = useState({});

  useEffect(() => {
    getCompanyDetails();
  }, [currentClient?.company_uuid]);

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
      incorporation_date: dayjs(currentClient?.incorporation_date).format(
        "YYYY/MM/DD"
      ),
      ckyc_id: null,
    });
  };

  const updateDetails = async () => {
    return await updateCompanyDetails({
      ...companyDetails,
      company_uuid: currentClient?.company_uuid,
      incorporation_date: dayjs(currentClient?.incorporation_date).format(
        "YYYY/MM/DD"
      ),
      ckyc_id: null,
      quote_uuid: selectedQuote?.quote_uuid,
    });
  };

  const handleFileUpload = async (files, fileType) => {
    if (files?.length) {
      const file = files[0];
      setFileName({ ...fileName, [fileType]: file.name });
      const formData = new FormData();
      formData.append("file", file);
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

  const handleChange = (e, field) => {
    const value = e.target.value.toUpperCase();
    setCompanyDetails({ ...companyDetails, [field]: value });

    if (field === "gst_no" && !isValidGST(value)) {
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

  const handleSaveDetails = async (e) => {
    const {
      address,
      place_of_incorporation,
      pincode,
      gst_file,
      pan_card,
      gst_no,
      pan_no,
      incorporation_date,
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
  };

  const handleInitiatePayment = async (e) => {
    setLoading(true);
    await handleSaveDetails();
    const res = await initiateInsurerPayment({
      quote_item_uuid: selectedQuote.quote_item_uuid,
    });
    setLoading(false);
    if (res) {
      sessionStorage.setItem("_orderSummaryData", JSON.stringify(res));
      handleClose("next");
    } else {
      router.push(`/thank-you`);
    }
  };



  return (
    <>
      <Offcanvas
        show={show}
        onHide={handleClose}
        placement="end"
        className={`${style.policyOffcanvasDiv}`}
      >
        <Offcanvas.Header className={`${style.policyOffcanvasHeaderDiv}`}>
          <div className={`${style.policyOffcanvasHeader}`}>
            <h3>Your KYC Details</h3>
            <span
              className={`${style.policyOffcanvasClose}`}
              onClick={handleClose}
            >
              <CloseIcon />
            </span>
          </div>
        </Offcanvas.Header>

        <Offcanvas.Body className={`${style.policyOffcanvasBodyDiv}`}>
          <div className={`${style.policyOffcanvasBody}`}>
            <StepsCard
              steps={steps}
              activeStep={activeStep}
            />
            <div className="stepsContainer m-4">
              <Row className="g-4">
                <Col lg={12}>
                  <OrderFormCard>
                    <div className={form.commonForm}>
                      <Form>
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
                      <Form>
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
                          customClass="mb-4"
                          validationType="pincode"
                          isInvalid={
                            invalid.pincode ||
                            (error && !companyDetails?.pincode)
                          }
                        />
                        <FloatInput
                          name="paymentPlace"
                          label="Place of Incorporation"
                          type="text"
                          required={true}
                          value={companyDetails?.place_of_incorporation}
                          onChange={(e) =>
                            setCompanyDetails({
                              ...companyDetails,
                              place_of_incorporation: e.target.value,
                            })
                          }
                          customClass="mb-4"
                          isInvalid={
                            error && !companyDetails?.place_of_incorporation
                          }
                        />
                        {/* Incorporation Date: */}
                        <Form.Group className="dateFormGroup dateFormSmallGroup mb-4">
                          <LocalizationProvider
                            dateAdapter={AdapterDayjs}
                            adapterLocale="en-gb"
                          >
                            <DatePicker
                              // label={"Incorporation Date" }
                              label={"DOB"}
                              // for magma Only -> sole proprietor => if yes than DOB else incorporation date
                              value={companyDetails?.incorporation_date}
                              onChange={(value) => {
                                setCompanyDetails({
                                  ...companyDetails,
                                  incorporation_date: value,
                                });
                              }}
                              isInvalid={
                                error && !companyDetails?.incorporation_date
                              }
                              style={{ borderRadius: 10 }}
                              renderInput={(params) => (
                                <TextField {...params} />
                              )}
                            />
                          </LocalizationProvider>
                        </Form.Group>
                      </Form>
                    </div>
                  </OrderFormCard>
                </Col>
              </Row>
            </div>
          </div>
          {/* footer */}
          <div className={`${style.policyOffcanvasFtr}`}>
            <div className={style.policyOffcanvasFtrBtn}>
              <Row>
                <Col lg={6}></Col>
                <Col lg={6}>
                  <ButtonItem
                    title="Save and Continue"
                    variante="orange"
                    size="medium"
                    loading={loading}
                    rightIcon={<ArrowRight />}
                    onClick={() => {
                      handleInitiatePayment();
                    }}
                    className="w-100"
                  />
                </Col>
              </Row>
            </div>
          </div>
        </Offcanvas.Body>
      </Offcanvas>
    </>
  );
}
