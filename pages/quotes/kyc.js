import React, { useContext, useEffect, useState } from "react";
import Head from "next/head";
import StateContext from "@/StateContext";
import { useRouter, useSearchParams } from "next/navigation";
import SelectSearchModule from "react-select-search";
const SelectSearch = SelectSearchModule?.default || SelectSearchModule;
import "react-select-search/style.css";

import { Container, Row, Col, Form } from "react-bootstrap";

import HeaderPlain from "@/component/v3/HeaderPlain";
import FooterPlain from "@/component/v3/FooterPlain";

import ReviewCardHeading from "@/component/v3/PaymentElements/ReviewCardHeading";
import ReviewHeadingTag from "@/component/v3/PaymentElements/ReviewHeadingTag";
import ReviewPolicyCard from "@/component/v3/PaymentElements/ReviewPolicyCard";

import ArrowLeft from "@/component/v3/Icons/ArrowLeft";
import OrderFormCard from "@/component/v3/PaymentElements/OrderFormCard";
import ButtonItem from "@/component/v3/Button";
import form from "@/assets/css/form.module.css";
import {
  fileUploadCompanyDocuments,
  getCompanyDetailsByUUID,
  initiateInsurerPayment,
  saveCompanyDetails,
  updateCompanyDetails,
} from "@/services/paymentService";
import FloatInput from "@/component/v3/FormElements/FloatInput";
import CloseIcon from "@/component/v3/Icons/CloseIcon";
import UploadIcon from "@/component/v3/Icons/UploadIcon";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { TextField } from "@mui/material";
import { toast } from "react-toastify";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import SoleProprietorFrom from "@/component/v3/Forms/SoleProprietorForm";
import { DOCUMENT_TYPE } from "@/constant";
import InsureFailurePopup from "@/component/v3/PaymentElements/InsureFailurePopup";
import { getAreaCodeList } from "@/services/marineService";
import {
  Cholamandalam_MS_General_Insurance_Quote,
  saveSessionStorage,
  SessionItem,
} from "@/utils";
import InsurerLoaderPopup from "@/component/v3/PaymentElements/InsurerLoaderPopup";

const labels = {
  skillEmployees: "mx_skilled_no_of_workers",
  skillWages: "mx_skilled_avg_monthly_salary",
  semiSkillEmployees: "mx_semi_skilled_no_of_workers",
  semiSkillWages: "mx_semi_skilled_avg_monthly_salary",
  unskillEmployees: "mx_un_skilled_no_of_workers",
  unskillWages: "mx_un_skilled_avg_monthly_salary",
};

export default function KYC() {
  const router = useRouter();
  const { currentClient, selectedQuote } = useContext(StateContext);
  const searchParams = useSearchParams();
  const quote_uuid = searchParams.get("quote_uuid");
  const company_uuid = searchParams.get("company_uuid");
  const steps = ["KYC Details"];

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

  const [soleProprietorDetails, setSoleProprietorDetails] = useState({
    salutation: "",
    gender: "",
    marital_status: "",
    occupation: "",
    dob: "",
    pan_number: "",

    sole_proprietor_documents: [],

    document_number: "",
    document_type: "",
    document_file_1: "",
    document_file_2: "",
  });

  const [activeStep, setActiveStep] = useState(2);
  const [invalid, setInvalid] = useState({});
  const [loading, setLoading] = useState(false);
  const [fileUploadLoading, setFileUploadLoading] = useState(false);
  const [error, setError] = useState(false);
  const [fileName, setFileName] = useState({});
  const [fileUploadStatus, setFileUploadStatus] = useState("");
  const [pincodeList, setPincodeList] = useState([]);
  const [companyDetails, setCompanyDetails] = useState({
    address: "",
    place_of_incorporation: "",
    pincode: "",
    area_code: null,
    ckyc_id: null,
    gst_no: "",
    pan_no: "",
    gst_file: null,
    pan_card: null,
    incorporation_date: "",
  });

  useEffect(() => {
    getCompanyDetails();
  }, [currentClient?.company_uuid]);

  const getCompanyDetails = async () => {
    if (currentClient?.company_uuid) {
      const res = await getCompanyDetailsByUUID(currentClient?.company_uuid);
      setCompanyDetails(res);
      getAreaCodeListAPI(res.pincode);
      setFileName({
        gst_file: res?.gst_file?.substring(res.gst_file.lastIndexOf("/") + 1),
        pan_card: res?.pan_card?.substring(res.pan_card.lastIndexOf("/") + 1),
      });
      if (res?.sole_proprietor_details) {
        setSoleProprietorDetails({
          ...res?.sole_proprietor_details,
          dob: dayjs(res?.sole_proprietor_details?.dob),
          document_type:
            res?.sole_proprietor_details?.sole_proprietor_documents[0]
              ?.document_type,
          document_number:
            res?.sole_proprietor_details?.sole_proprietor_documents[0]
              ?.document_number,
          document_file_1:
            res?.sole_proprietor_details?.sole_proprietor_documents[0]
              ?.document_file_1,
          document_file_2:
            res?.sole_proprietor_details?.sole_proprietor_documents[0]
              ?.document_file_2,
        });
      }
    }
  };

  const getAreaCodeListAPI = async (pincode) => {
    const res = await getAreaCodeList(pincode);
    setPincodeList(res);
  };

  const saveDetails = async () => {
    return await saveCompanyDetails({
      ...companyDetails,
      company_uuid: currentClient?.company_uuid,
      incorporation_date: companyDetails?.incorporation_date
        ? dayjs(companyDetails?.incorporation_date).format("YYYY/MM/DD")
        : null,
      ckyc_id: null,
      sole_proprietor_details: isSoleProprietor
        ? {
            salutation: soleProprietorDetails.salutation,
            gender: soleProprietorDetails.gender,
            marital_status: soleProprietorDetails.marital_status,
            occupation: soleProprietorDetails.occupation,
            dob: soleProprietorDetails.dob
              ? dayjs(soleProprietorDetails.dob).format("YYYY/MM/DD")
              : null,
            pan_number: soleProprietorDetails.pan_number,
            sole_proprietor_documents: [
              {
                document_number: soleProprietorDetails.document_number,
                document_type: soleProprietorDetails.document_type,
                document_file_1: soleProprietorDetails.document_file_1,
                document_file_2: soleProprietorDetails.document_file_2,
              },
            ],
          }
        : {},
    });
  };

  const updateDetails = async () => {
    const sole_proprietor_details = isSoleProprietor
      ? {
          salutation: soleProprietorDetails.salutation,
          gender: soleProprietorDetails.gender,
          marital_status: soleProprietorDetails.marital_status,
          occupation: soleProprietorDetails.occupation,
          dob: soleProprietorDetails.dob,
          pan_number: soleProprietorDetails.pan_number,
          sole_proprietor_documents: [
            {
              document_number: soleProprietorDetails.document_number,
              document_type: soleProprietorDetails.document_type,
              document_file_1: soleProprietorDetails.document_file_1,
              document_file_2: soleProprietorDetails.document_file_2,
            },
          ],
        }
      : {};
    saveSessionStorage(
      SessionItem.SOLE_PROPRIETOR_DETAILS,
      sole_proprietor_details
    );
    return await updateCompanyDetails({
      ...companyDetails,
      company_uuid: currentClient?.company_uuid,
      incorporation_date: companyDetails?.incorporation_date
        ? dayjs(companyDetails?.incorporation_date).format("YYYY/MM/DD")
        : null,
      ckyc_id: null,
      sole_proprietor_details: sole_proprietor_details,
    });
  };

  const handleFileUpload = async (files, fileType) => {
    if (files?.length) {
      const file = files[0];
      setFileName({ ...fileName, [fileType]: file.name });
      const formData = new FormData();
      formData.append("file", file);
      formData.append("company_uuid", currentClient.company_uuid);
      setFileUploadLoading(true);
      const res = await fileUploadCompanyDocuments(formData);
      if (res) {
        setFileUploadLoading(false);
        setCompanyDetails({
          ...companyDetails,
          [fileType]: res.imageUrl,
        });
        setFileUploadStatus("success");
        toast.success("Uploaded!");
      } else {
        setFileUploadLoading(false);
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

  const [showAlertPolicy, setShowAlertPolicy] = useState(false);
  const handleShowAlertPolicy = () => {
    setShowAlertPolicy(true);
  };

  const handleCloseAlertPolicy = () => {
    setShowAlertPolicy(false);
    router.push(`/quotes?quote_uuid=${quote_uuid}&company_uuid=${company_uuid}`);
  };

  const handleSaveDetails = async (e) => {
    if (isSoleProprietor && !validationSoleProprietor()) {
      return;
    }

    const {
      address,
      place_of_incorporation,
      pincode,
      gst_file,
      pan_card,
      gst_no,
      pan_no,
      incorporation_date,
      area_code,
    } = companyDetails;
    if (
      !address ||
      !place_of_incorporation ||
      !gst_no ||
      // !pan_no ||
      !pincode
      // || !gst_file
      // || !pan_card
    ) {
      setError(true);
      setLoading(false);
      return;
    }

    if (
      Cholamandalam_MS_General_Insurance_Quote ===
        selectedQuote?.insurer?.leadSchemaName &&
      !area_code
    ) {
      setInvalid({ area_code: true });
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

    if (!isSoleProprietor && !isValidPAN(pan_no)) {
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

    const res = await initiateInsurerPayment({
      quote_item_uuid: selectedQuote.quote_item_uuid,
    });
    setLoading(false);
    if (res?.status === 406) {
      handleShowAlertPolicy();
      return;
    } else if (res?.status === 400) {
      return;
    }

    if (res) {
      sessionStorage.setItem("_orderSummaryData", JSON.stringify(res));
      router.push(`/quotes/order-summary-v2?quote_uuid=${quote_uuid}&company_uuid=${company_uuid}`);
    } else {
      router.push(`/thank-you`);
    }
  };

  const goToPaymentPage = async () => {
    setLoading(true);

    await handleSaveDetails();
  };

  const validationSoleProprietor = (e) => {
    const {
      salutation,
      gender,
      marital_status,
      occupation,
      dob,
      pan_number,
      document_number,
      document_type,
      document_file_1,
      document_file_2,
    } = soleProprietorDetails;

    if (
      !salutation ||
      !gender ||
      !marital_status ||
      !occupation ||
      !pan_number ||
      !dob ||
      !document_number ||
      !document_type ||
      !document_file_1
    ) {
      setError(true);
      setLoading(false);
      console.log("Please fill all the fields");
      return false;
    }

    if (document_type === DOCUMENT_TYPE.AADHAR_CARD) {
      // validation for document_number with regex
      if (
        !document_number ||
        document_number.length !== 12 ||
        !/^\d{12}$/.test(document_number)
      ) {
        setError(true);
        setInvalid({ document_number: true });
        toast.error("Please enter a valid 12-digit Aadhar number");
        setLoading(false);
        return false;
      }

      if (!document_file_2) {
        setError(true);
        toast.error("Please upload Aadhar card back");
        setLoading(false);
        return false;
      }
    } else if (document_type === DOCUMENT_TYPE.DRIVING_LICENSE) {
      // validation for document_number with regex
      if (
        !document_number ||
        !/^(([A-Z]{2}[0-9]{2})( )|([A-Z]{2}-[0-9]{2}))((19|20)[0-9][0-9])[0-9]{7}$/.test(
          document_number
        )
      ) {
        setError(true);
        setInvalid({ document_number: true });
        toast.error("Please enter a valid Driving License number");
        setLoading(false);
        return false;
      }

      if (!document_file_1) {
        setError(true);
        toast.error("Please upload Driving License");
        setInvalid({ document_file_1: true });
        setLoading(false);
        return false;
      }
      if (!document_file_2) {
        setError(true);
        toast.error("Please upload Driving License back");
        setLoading(false);
        return false;
      }
    } else if (document_type === DOCUMENT_TYPE.PASSPORT) {
      // validation for document_number with regex
      if (
        !document_number ||
        !/[A-Z][1-9]\d\s?\d{4}[1-9]$/.test(document_number)
      ) {
        setError(true);
        setInvalid({ document_number: true });
        toast.error("Please enter a valid Passport number");
        setLoading(false);
        return false;
      }

      if (!document_file_1) {
        setError(true);
        toast.error("Please upload Passport");
        setInvalid({ document_file_1: true });
        setLoading(false);
        return false;
      }
      if (!document_file_2) {
        setError(true);
        toast.error("Please upload Passport back");
        setLoading(false);
        return false;
      }
    } else if (document_type === DOCUMENT_TYPE.VOTER_ID) {
      // validation for document_number with regex
      if (
        !document_number ||
        document_number.length < 10 ||
        document_number.length > 10 ||
        !/^[A-Z]{3}\d{7}$/.test(document_number)
      ) {
        setError(true);
        setInvalid({ document_number: true });
        toast.error("Please enter a valid Voter ID number");
        setLoading(false);
        return false;
      }

      if (!document_file_1) {
        setError(true);
        setInvalid({ document_file_1: true });
        toast.error("Please upload Voter ID");
        setLoading(false);
        return false;
      }

      if (!document_file_2) {
        setError(true);
        toast.error("Please upload Voter ID back");
        setLoading(false);
        return false;
      }
    }

    if (!isValidPAN(pan_number)) {
      setError(true);
      setInvalid({ pan_number: true });
      toast.error("Invalid PAN Number");
      setLoading(false);
      return false;
    }

    setError(false);
    setInvalid({});
    return true;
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
                  title={activeStep > 1 ? "Worker Details" : "Back to review"}
                  variante="ghost"
                  size="small"
                  leftIcon={<ArrowLeft />}
                  onClick={() => {
                    // if (steps.length > 1 && activeStep > 1)
                    //   setActiveStep(activeStep - 1);
                    // else
                    router.back();
                  }}
                />
                {/* {steps.length === 1 ? null : (
                  <StepsCard
                    steps={steps}
                    activeStep={activeStep}
                    customClass="mt-4"
                  />
                )} */}
                <div className="stepsContainer m-0">
                  <Row className="g-4">
                    {isSoleProprietor && (
                      <SoleProprietorFrom
                        soleProprietorDetails={soleProprietorDetails}
                        setSoleProprietorDetails={setSoleProprietorDetails}
                        setFileUploadLoading={setFileUploadLoading}
                        error={error}
                        invalid={invalid}
                        setInvalid={setInvalid}
                        companyDetails={companyDetails}
                      />
                    )}
                    <Col lg={12}>
                      <OrderFormCard>
                        <div className={form.commonForm}>
                          <Form>
                            <>
                              <div className="d-none d-lg-block">
                                <ReviewCardHeading
                                  title="Your Company KYC Details"
                                  description="Please upload an image or a PDF file of your PAN Card and your GST Certificate."
                                  border={true}
                                  size="medium"
                                  customClass="my-4"
                                />
                              </div>
                              <div className="d-lg-none">
                                <ReviewCardHeading
                                  title="Your Company KYC Details"
                                  size="medium"
                                  border={true}
                                  customClass="mt-4 mb-2"
                                />
                                <ReviewCardHeading
                                  title=""
                                  description="Please upload an image or a PDF file of your PAN Card and your GST Certificate."
                                  customClass="mb-4"
                                />
                              </div>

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
                                      <div
                                        className={`${form.formFileDisplay}`}
                                      >
                                        <label>
                                          <span>{fileName.gst_file}</span>{" "}
                                          <i
                                            onClick={() =>
                                              removeFile("gst_file")
                                            }
                                          >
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
                                {!isSoleProprietor && (
                                  <Col lg={6}>
                                    <FloatInput
                                      name="PAN_No"
                                      label="Company PAN Card Number"
                                      type="text"
                                      value={companyDetails.pan_no}
                                      onChange={(e) =>
                                        handleChange(e, "pan_no")
                                      }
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
                                )}
                                {!isSoleProprietor && (
                                  <Col lg={6}>
                                    <Form.Group controlId="formPanCard">
                                      {fileName.pan_card ? (
                                        <div
                                          className={`${form.formFileDisplay}`}
                                        >
                                          <label>
                                            <span>{fileName.pan_card}</span>{" "}
                                            <i
                                              onClick={() =>
                                                removeFile("pan_card")
                                              }
                                            >
                                              <CloseIcon />
                                            </i>
                                          </label>
                                        </div>
                                      ) : (
                                        <div
                                          className={`${form.formFileGroup}`}
                                        >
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
                                )}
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
                            <Row>
                              <Col lg={6}>
                                <FloatInput
                                  name="pincode"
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

                                    if (
                                      e.target.value >= 100000 &&
                                      e.target.value <= 999999
                                    ) {
                                      getAreaCodeListAPI(e.target.value);
                                    }
                                  }}
                                  customClass="mb-4"
                                  validationType="pincode"
                                  isInvalid={
                                    invalid.pincode ||
                                    (error && !companyDetails?.pincode)
                                  }
                                />
                              </Col>
                              {/* area code for chola */}
                              {Cholamandalam_MS_General_Insurance_Quote ===
                                selectedQuote?.insurer?.leadSchemaName && (
                                <Col lg={6}>
                                  <Form.Group
                                    className={`selectDropDiv searchDropDiv ${
                                      companyDetails?.area_code
                                        ? "selectedDropDiv"
                                        : null
                                    }`}
                                  >
                                    <SelectSearch
                                      options={pincodeList.map((item) => ({
                                        name: item.area,
                                        value: item.area_code,
                                        data: item,
                                      }))}
                                      name="area-code"
                                      placeholder={`Select Area Code`}
                                      value={companyDetails?.area_code}
                                      onChange={(value, option) => {
                                        setCompanyDetails({
                                          ...companyDetails,
                                          area_code: value,
                                        });
                                      }}
                                      search
                                      required
                                      isInvalid={
                                        error && !companyDetails?.area_code
                                      }
                                      className={`${
                                        error && !companyDetails?.area_code
                                          ? "is-invalid"
                                          : ""
                                      } select-search`}
                                      renderValue={(valueProps) => (
                                        <input
                                          id={`employee-risk-state-input`}
                                          className={`select-search-input ${
                                            valueProps.className || ""
                                          }`}
                                          {...valueProps}
                                        />
                                      )}
                                    />
                                    <label>{`Area Code`}</label>
                                  </Form.Group>
                                </Col>
                              )}
                              <Col lg={6}>
                                <FloatInput
                                  name="place"
                                  label="Place of Incorporation"
                                  type="text"
                                  required={true}
                                  value={companyDetails?.place_of_incorporation}
                                  onChange={(e) => {
                                    const sanitizedValue =
                                      e.target.value.replace(
                                        /[^a-zA-Z\s]/g,
                                        ""
                                      );
                                    setCompanyDetails({
                                      ...companyDetails,
                                      place_of_incorporation: sanitizedValue,
                                    });
                                  }}
                                  customClass="mb-4"
                                  isInvalid={
                                    error &&
                                    !companyDetails?.place_of_incorporation
                                  }
                                />
                              </Col>
                              <Col lg={6}>
                                {/* Incorporation Date: */}
                                <Form.Group className="dateFormGroup mb-4">
                                  <LocalizationProvider
                                    dateAdapter={AdapterDayjs}
                                    adapterLocale="en-gb"
                                  >
                                    <DatePicker
                                      label={"Incorporation Date"}
                                      value={
                                        companyDetails?.incorporation_date
                                          ? dayjs(
                                              companyDetails?.incorporation_date
                                            )
                                          : null
                                      }
                                      onChange={(value) => {
                                        setCompanyDetails({
                                          ...companyDetails,
                                          incorporation_date: value,
                                        });
                                      }}
                                      style={{ borderRadius: 10 }}
                                      renderInput={(params) => (
                                        <TextField
                                          {...params}
                                          fullWidth
                                          error={Boolean(
                                            error &&
                                              !companyDetails?.incorporation_date
                                          )}
                                        />
                                      )}
                                      className={
                                        error &&
                                        !companyDetails?.incorporation_date
                                          ? "is-invalid"
                                          : ""
                                      }
                                    />
                                  </LocalizationProvider>
                                </Form.Group>
                              </Col>
                            </Row>
                          </Form>
                        </div>
                      </OrderFormCard>
                    </Col>
                  </Row>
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
                      id="wc-confirm-and-continue-btn"
                      title="Confirm and Continue"
                      size="medium"
                      loading={loading || fileUploadLoading}
                      onClick={goToPaymentPage}
                      className="w-100"
                    />
                  </Col>
                </Row>
              </div>
            </Col>
          </Row>
        </Container>
        <InsureFailurePopup
          show={showAlertPolicy}
          handleClose={handleCloseAlertPolicy}
        />
        <InsurerLoaderPopup show={loading} />
        <FooterPlain />
      </section>
    </>
  );
}
