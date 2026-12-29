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
import CollapsedCard from "@/component/v3/PaymentElements/ReviewUserDetails/CollapsedCard";
import reviewStyle from "@/component/v3/PaymentElements/ReviewUserDetails/style.module.css";
import OrderFormCard from "@/component/v3/PaymentElements/OrderFormCard";
import StepsCard from "@/component/v3/PaymentElements/StepsCard";
import { updateMagmaClassificationAnswer } from "@/services/tpService";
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
import { getWCOccupation } from "@/services/cholaAPI";
import {
  getCityList,
  getPincodeList,
  getStateList,
} from "@/services/wcService";
import {
  Cholamandalam_MS_General_Insurance_Quote,
  Magma_HDI_General_Insurance_Quote,
  saveSessionStorage,
  SessionItem,
} from "@/utils";
import SoleProprietorFrom from "@/component/v3/Forms/SoleProprietorForm";
import { DOCUMENT_TYPE } from "@/constant";
import InsureFailurePopup from "@/component/v3/PaymentElements/InsureFailurePopup";
import InsurerLoaderPopup from "@/component/v3/PaymentElements/InsurerLoaderPopup";
import L1QuestionContext from "@/ContextAPI/L1Question";

const labels = {
  skillEmployees: "mx_skilled_no_of_workers",
  skillWages: "mx_skilled_avg_monthly_salary",
  semiSkillEmployees: "mx_semi_skilled_no_of_workers",
  semiSkillWages: "mx_semi_skilled_avg_monthly_salary",
  unskillEmployees: "mx_un_skilled_no_of_workers",
  unskillWages: "mx_un_skilled_avg_monthly_salary",
};

export default function WCProposal() {
  const router = useRouter();
  const { currentClient, selectedQuote, businessSelectValue, currentProduct } =
    useContext(StateContext);
  const { L1Answer, getL1AnswerAPI } = useContext(L1QuestionContext);
  const searchParams = useSearchParams();
  const quote_uuid = searchParams.get("quote_uuid");
  const company_uuid = searchParams.get("company_uuid");
  const steps = ["Worker Details", "KYC Details"];
  const [panIndiaRiskLocation, setPanIndiaRiskLocation] = useState(
    Magma_HDI_General_Insurance_Quote === selectedQuote?.insurer?.leadSchemaName
      ? false
      : true
  );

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

  const [activeStep, setActiveStep] = useState(1);
  const [invalid, setInvalid] = useState({});
  const [loading, setLoading] = useState(false);
  const [fileUploadLoading, setFileUploadLoading] = useState(false);
  const [error, setError] = useState(false);
  const [EmployeesDetails, setEmployeesDetails] = useState([]);
  const [MagmaClassificationAnswer, setMagmaClassificationAnswer] = useState(
    {}
  );
  const [fileName, setFileName] = useState({});
  const [fileUploadStatus, setFileUploadStatus] = useState("");
  const [hostname, setHostname] = useState("");
  const [workerTypeList, setWorkerTypeList] = useState([]);
  const [stateList, setStateList] = useState([]);
  const [cityList, setCityList] = useState([]);
  const [pincodeList, setPincodeList] = useState([]);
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

  useEffect(() => {
    getCompanyDetails();
    getWCOccupationAPI();
    getStateListAPI();
  }, [currentClient?.company_uuid]);

  const getCompanyDetails = async () => {
    if (currentClient?.company_uuid) {
      const res = await getCompanyDetailsByUUID(currentClient?.company_uuid);
      setCompanyDetails(res);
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

  const getWCOccupationAPI = async () => {
    const res = await getWCOccupation();
    setWorkerTypeList(res);
  };

  const getStateListAPI = async () => {
    const res = await getStateList();
    res.sort((a, b) => a.state_name.localeCompare(b.state_name));
    setStateList(res);
  };

  const getCityListAPI = async (stateId) => {
    const res = await getCityList(stateId);
    res.sort((a, b) =>
      a.city_district_name.localeCompare(b.city_district_name)
    );
    setCityList(res);
  };

  const getPinCodeListAPI = async (cityId) => {
    const res = await getPincodeList(cityId);
    const uniquePincodes = res
      .filter(
        (item, index, self) =>
          index === self.findIndex((t) => t.pincode === item.pincode)
      )
      .sort((a, b) => String(a.pincode).localeCompare(String(b.pincode)));
    setPincodeList(uniquePincodes);
  };

  const saveDetails = async () => {
    const sole_proprietor_details = isSoleProprietor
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
      : {};
    saveSessionStorage(
      SessionItem.SOLE_PROPRIETOR_DETAILS,
      sole_proprietor_details
    );
    return await saveCompanyDetails({
      ...companyDetails,
      company_uuid: currentClient?.company_uuid,
      incorporation_date: companyDetails?.incorporation_date
        ? dayjs(companyDetails?.incorporation_date).format("YYYY/MM/DD")
        : null,
      ckyc_id: null,
      sole_proprietor_details: sole_proprietor_details,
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
    } = companyDetails;

    // Only validate required fields if not sole proprietor
    if (!isSoleProprietor) {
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

  useEffect(() => {
    if (L1Answer?.length > 0) getEmployeesDetailsFromL1Answer();
    else
      getL1AnswerAPI(
        currentClient.id,
        businessSelectValue.value,
        currentProduct?.id
      );
  }, [L1Answer.length]);

  const handleSaveAndContinue = async () => {
    setLoading(true);
    if (
      Object.keys(MagmaClassificationAnswer).length != EmployeesDetails.length
    ) {
      setLoading(false);
      setError(true);
      setInvalid({ workerType: true });
      toast.error("Please select Worker Type.");
      return;
    }

    for (const key in MagmaClassificationAnswer) {
      const answer = MagmaClassificationAnswer[key];

      // validation for numberOfWorkers
      if (
        !answer.skills ||
        !Array.isArray(answer.skills) ||
        answer.skills.some(
          (skill) =>
            skill.numberOfWorkers === undefined ||
            skill.numberOfWorkers === null ||
            skill.numberOfWorkers === "" ||
            isNaN(Number(skill.numberOfWorkers)) ||
            Number(skill.numberOfWorkers) < 0
        )
      ) {
        setLoading(false);
        setError(true);
        setInvalid({ ...invalid, skillEmployees: true });
        toast.error("Please enter a valid number of workers.");
        return;
      }

      // validation for avgMonthlySalary (skillWages)
      if (
        !answer.skills ||
        !Array.isArray(answer.skills) ||
        answer.skills.some(
          (skill) =>
            skill.avgMonthlySalary === undefined ||
            skill.avgMonthlySalary === null ||
            skill.avgMonthlySalary === "" ||
            isNaN(Number(skill.avgMonthlySalary)) ||
            Number(skill.avgMonthlySalary) < 0
        )
      ) {
        setLoading(false);
        setError(true);
        setInvalid({ ...invalid, skillWages: true });
        toast.error("Please enter a valid average monthly salary.");
        return;
      }

      if (!panIndiaRiskLocation) {
        if (
          !answer.risk_location ||
          !answer.state_code ||
          !answer.state_name ||
          !answer.city_district_code ||
          !answer.city_district_name ||
          !answer.pincode ||
          !answer.pincode_id
        ) {
          setLoading(false);
          setError(true);
          toast.error("Please fill all required fields for Risk Details.");
          return;
        }
      }

      if (
        Cholamandalam_MS_General_Insurance_Quote ===
          selectedQuote?.insurer?.leadSchemaName &&
        (!answer.occupation_id || !answer.worker_details_id)
      ) {
        setLoading(false);
        setError(true);
        toast.error("Please select worker type.");
        return;
      }
    }

    const body = Object.values(MagmaClassificationAnswer);

    updateMagmaClassificationAnswer(body).then((res) => {
      if (res.status === 406) {
        setLoading(false);
        handleShowAlertPolicy();
      } else if (res.status === 400) {
        setLoading(false);
        toast.success(
          res.messages || "Something went wrong. Please try again later."
        );
      } else {
        setError(false);
        setLoading(false);
        toast.success("Worker Type updated successfully.");
        setActiveStep(activeStep + 1);
      }
    });
  };

  const getEmployeesDetailsFromL1Answer = async () => {
    setLoading(true);

    // Step 1: Filter objects with "optionType" = "wcOccupancy"
    const filteredData = L1Answer.filter(
      (item) => item.optionType === "wcOccupancy"
    )[0];

    if (!filteredData?.workerDetailsId) {
      setEmployeesDetails([]);
      setLoading(false);
      return;
    }

    // Step 2: Map to extract required fields
    const output = filteredData.workerDetailsId.map((item, index) => ({
      answerId: filteredData.answerId[index],
      answerText: filteredData.answerText[index],
      workerDetailsId: filteredData.workerDetailsId[index],
      skillEmployees: parseInt(
        L1Answer.find(
          (item) => item.question.leadSchemaName === labels.skillEmployees
        )?.answerText[index] || "0"
      ),
      skillWages: parseInt(
        L1Answer.find(
          (item) => item.question.leadSchemaName === labels.skillWages
        )?.answerText[index] || "0"
      ),
    }));

    setEmployeesDetails(output || []);

    let MagmaClassificationAnswerTmp = {
      ...MagmaClassificationAnswer,
    };
    output.forEach((item) => {
      MagmaClassificationAnswerTmp[item.workerDetailsId] = {
        occupation_id: null,
        worker_details_id: item.workerDetailsId,
        skills: [
          {
            skillLevel: "Skilled",
            numberOfWorkers: item?.skillEmployees,
            avgMonthlySalary: item?.skillWages,
          },
        ],
      };
    });
    setMagmaClassificationAnswer(MagmaClassificationAnswerTmp);
    setLoading(false);
  };

  const goToPaymentPage = async () => {
    setLoading(true);
    if (activeStep === 1) {
      handleSaveAndContinue();
      return;
    }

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

    // Collect all missing required fields
    const missingFields = [];

    if (!salutation) missingFields.push("Salutation");
    if (!gender) missingFields.push("Gender");
    if (!marital_status) missingFields.push("Marital Status");
    if (!occupation) missingFields.push("Occupation");
    if (!dob) missingFields.push("Date of Birth");
    if (!pan_number) missingFields.push("PAN Number");

    // Document type specific field requirements
    if (!document_type) {
      missingFields.push("Document Type");
    } else {
      // If document type is selected, check document number and files based on type
      if (!document_number) {
        missingFields.push("Document Number");
      }

      // Document type specific file requirements
      switch (document_type) {
        case DOCUMENT_TYPE.AADHAR_CARD:
          if (!document_file_1) missingFields.push("Aadhar Card Front");
          if (!document_file_2) missingFields.push("Aadhar Card Back");
          break;
        case DOCUMENT_TYPE.DRIVING_LICENSE:
          if (!document_file_1) missingFields.push("Driving License Front");
          if (!document_file_2) missingFields.push("Driving License Back");
          break;
        case DOCUMENT_TYPE.PASSPORT:
          if (!document_file_1) missingFields.push("Passport Front");
          if (!document_file_2) missingFields.push("Passport Back");
          break;
        case DOCUMENT_TYPE.VOTER_ID:
          if (!document_file_1) missingFields.push("Voter ID Front");
          if (!document_file_2) missingFields.push("Voter ID Back");
          break;
      }
    }

    // If any required fields are missing, show error with all missing fields
    if (missingFields.length > 0) {
      setError(true);
      setLoading(false);

      // Create error message with all missing fields
      const errorMessage = `Please fill all the required fields: ${missingFields.join(
        ", "
      )}`;
      toast.error(errorMessage);
      console.log("Missing fields:", missingFields);
      return false;
    }

    // Document type specific validations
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
                  disabled={loading}
                  leftIcon={<ArrowLeft />}
                  onClick={() => {
                    if (activeStep > 1) setActiveStep(activeStep - 1);
                    else router.back();
                  }}
                />
                {steps.length === 1 ? null : (
                  <StepsCard
                    steps={steps}
                    activeStep={activeStep}
                    customClass="mt-4"
                  />
                )}
                <div className="stepsContainer m-0">
                  {activeStep === 1 ? (
                    <Row className="g-4">
                      <Col lg={12}>
                        <div className="d-none d-lg-block">
                          <ReviewCardHeading
                            title="Confirm your Worker Details"
                            description="To help us offer the best coverage, please select the worker category and confirm the number of workers and their average salary across skilled, semi-skilled, and unskilled roles."
                            size="medium"
                            customClass="my-4"
                          />
                        </div>
                        <div className="d-lg-none">
                          <ReviewCardHeading
                            title="Confirm your Worker Details"
                            size="medium"
                            border={true}
                            customClass="mt-4 mb-2"
                          />
                          <ReviewCardHeading
                            title=""
                            description="To help us offer the best coverage, please select the worker category and confirm the number of workers and their average salary across skilled, semi-skilled, and unskilled roles."
                            size=""
                            border={true}
                            customClass="mt-4 mb-2"
                          />
                        </div>
                        <div className={reviewStyle.reviewDtlBody}>
                          {EmployeesDetails?.map((item, index) => {
                            return (
                              <CollapsedCard
                                key={index}
                                title={`Employee Details`}
                              >
                                <div className={reviewStyle.reviewDtlBody}>
                                  <ul className="mb-3">
                                    <li className="w-100">
                                      <span>{"Occupancy"}</span>
                                      <p>{item.answerText}</p>
                                    </li>
                                  </ul>
                                  {/* <ul className="mb-3">
                                    {Object.keys(labels).map((labelKey) => (
                                      <li key={labelKey}>
                                        <span>{labels[labelKey]}</span>
                                        <p>{item[labelKey]}</p>
                                      </li>
                                    ))}
                                  </ul> */}
                                  <OrderFormCard customClass="mt-4">
                                    <div className={form.commonForm}>
                                      <Form>
                                        <Row className="g-3 g-xl-4 mb-4">
                                          <Col lg={6}>
                                            <FloatInput
                                              name="skillEmployees"
                                              label="No of Employees"
                                              type="text"
                                              value={item.skillEmployees}
                                              onChange={(e) => {
                                                let MagmaClassificationAnswerTmp =
                                                  {
                                                    ...MagmaClassificationAnswer,
                                                  };

                                                let semiSkillValue =
                                                  MagmaClassificationAnswerTmp[
                                                    item.workerDetailsId
                                                  ].skills.filter(
                                                    (itm) =>
                                                      itm.skillLevel ===
                                                      "Skilled"
                                                  );

                                                MagmaClassificationAnswerTmp[
                                                  item.workerDetailsId
                                                ] = {
                                                  ...MagmaClassificationAnswerTmp[
                                                    item.workerDetailsId
                                                  ],
                                                  skills: [
                                                    {
                                                      skillLevel: "Skilled",
                                                      numberOfWorkers:
                                                        e.target.value,
                                                      avgMonthlySalary:
                                                        semiSkillValue[0]
                                                          .avgMonthlySalary,
                                                    },
                                                  ],
                                                };

                                                setMagmaClassificationAnswer(
                                                  MagmaClassificationAnswerTmp
                                                );

                                                let updatedEmployeesDetails = [
                                                  ...EmployeesDetails,
                                                ];
                                                updatedEmployeesDetails[index] =
                                                  {
                                                    ...updatedEmployeesDetails[
                                                      index
                                                    ],
                                                    skillEmployees:
                                                      e.target.value,
                                                  };
                                                setEmployeesDetails(
                                                  updatedEmployeesDetails
                                                );
                                                setInvalid({
                                                  ...invalid,
                                                  skillEmployees: false,
                                                });
                                              }}
                                              isInvalid={
                                                invalid.skillEmployees ||
                                                (error && !item.skillEmployees)
                                              }
                                              errors={
                                                invalid.skillEmployees &&
                                                "Please Write No of Employees"
                                              }
                                            />
                                          </Col>
                                          <Col lg={6}>
                                            <FloatInput
                                              name="skillWages"
                                              label="Wages of Employees"
                                              type="text"
                                              value={item.skillWages}
                                              // onChange={(e) => {}}
                                              onChange={(e) => {
                                                let MagmaClassificationAnswerTmp =
                                                  {
                                                    ...MagmaClassificationAnswer,
                                                  };
                                                let skillWagesValue =
                                                  MagmaClassificationAnswerTmp[
                                                    item.workerDetailsId
                                                  ].skills.filter(
                                                    (itm) =>
                                                      itm.skillLevel ===
                                                      "Skilled"
                                                  );
                                                MagmaClassificationAnswerTmp[
                                                  item.workerDetailsId
                                                ] = {
                                                  ...MagmaClassificationAnswerTmp[
                                                    item.workerDetailsId
                                                  ],
                                                  skills: [
                                                    {
                                                      skillLevel: "Skilled",
                                                      numberOfWorkers:
                                                        skillWagesValue[0]
                                                          .numberOfWorkers,
                                                      avgMonthlySalary:
                                                        e.target.value,
                                                    },
                                                  ],
                                                };

                                                setMagmaClassificationAnswer(
                                                  MagmaClassificationAnswerTmp
                                                );
                                                let updatedEmployeesDetails = [
                                                  ...EmployeesDetails,
                                                ];
                                                updatedEmployeesDetails[index] =
                                                  {
                                                    ...updatedEmployeesDetails[
                                                      index
                                                    ],
                                                    skillWages: e.target.value,
                                                  };
                                                setEmployeesDetails(
                                                  updatedEmployeesDetails
                                                );
                                                setInvalid({
                                                  ...invalid,
                                                  skillWages: false,
                                                });
                                              }}
                                              isInvalid={
                                                invalid.skillWages ||
                                                (error && !item.skillWages)
                                              }
                                              errors={
                                                invalid.skillWages &&
                                                "Please Write Wages of Employees"
                                              }
                                            />
                                          </Col>
                                          {Cholamandalam_MS_General_Insurance_Quote ===
                                            selectedQuote?.insurer
                                              ?.leadSchemaName && (
                                            <Col lg={12}>
                                              <Form.Group
                                                className={`selectDropDiv searchDropDiv ${
                                                  MagmaClassificationAnswer[
                                                    item.workerDetailsId
                                                  ]?.occupation_id
                                                    ? "selectedDropDiv"
                                                    : null
                                                }`}
                                              >
                                                <SelectSearch
                                                  options={workerTypeList.map(
                                                    (item) => ({
                                                      name: item.displayValue,
                                                      value: item.id,
                                                    })
                                                  )}
                                                  name="workerType"
                                                  placeholder={`Search Worker Type`}
                                                  onChange={(value, option) => {
                                                    let MagmaClassificationAnswerTmp =
                                                      {
                                                        ...MagmaClassificationAnswer,
                                                      };

                                                    MagmaClassificationAnswerTmp[
                                                      item.workerDetailsId
                                                    ] = {
                                                      ...MagmaClassificationAnswerTmp[
                                                        item.workerDetailsId
                                                      ],
                                                      occupation_id: value,
                                                    };

                                                    setMagmaClassificationAnswer(
                                                      MagmaClassificationAnswerTmp
                                                    );
                                                  }}
                                                  search
                                                  value={
                                                    MagmaClassificationAnswer[
                                                      item.workerDetailsId
                                                    ]?.occupation_id
                                                  }
                                                  required
                                                  className={`${
                                                    invalid.workerType ||
                                                    (error &&
                                                      !MagmaClassificationAnswer[
                                                        item.workerDetailsId
                                                      ]?.occupation_id)
                                                      ? "is-invalid"
                                                      : ""
                                                  } select-search`}
                                                  isInvalid={
                                                    invalid.workerType ||
                                                    (error &&
                                                      !MagmaClassificationAnswer[
                                                        item.workerDetailsId
                                                      ]?.occupation_id)
                                                  }
                                                  renderValue={(valueProps) => (
                                                    <input
                                                      id={`employee-worker-type-input`}
                                                      className={`select-search-input ${
                                                        valueProps.className ||
                                                        ""
                                                      }`}
                                                      {...valueProps}
                                                    />
                                                  )}
                                                />
                                                <label>{`Worker Type`}</label>
                                              </Form.Group>
                                            </Col>
                                          )}
                                        </Row>
                                        <Row className="g-3 mb-4">
                                          <Col lg={12}>
                                            <ReviewCardHeading
                                              title="Risk Location Details"
                                              size="medium"
                                              border={true}
                                              customClass="mb-3"
                                            />
                                            {Magma_HDI_General_Insurance_Quote ===
                                            selectedQuote?.insurer
                                              ?.leadSchemaName ? null : (
                                              <Form.Group>
                                                <div
                                                  className={`${form.formCheckRadioGroup}`}
                                                >
                                                  <Form.Check
                                                    inline
                                                    type="radio"
                                                    id={`yes-pan-india`}
                                                    name={"pan-india"}
                                                    label={"Pan India"}
                                                    value={true}
                                                    key={"yes"}
                                                    checked={
                                                      panIndiaRiskLocation
                                                    }
                                                    onClick={() => {
                                                      setPanIndiaRiskLocation(
                                                        !panIndiaRiskLocation
                                                      );
                                                      let risk_location = "";
                                                      if (
                                                        !panIndiaRiskLocation
                                                      ) {
                                                        risk_location =
                                                          "Pan India";
                                                      } else {
                                                        risk_location = "";
                                                      }
                                                      let MagmaClassificationAnswerTmp =
                                                        {
                                                          ...MagmaClassificationAnswer,
                                                        };

                                                      MagmaClassificationAnswerTmp[
                                                        item.workerDetailsId
                                                      ] = {
                                                        ...MagmaClassificationAnswerTmp[
                                                          item.workerDetailsId
                                                        ],
                                                        risk_location:
                                                          risk_location,
                                                      };

                                                      setMagmaClassificationAnswer(
                                                        MagmaClassificationAnswerTmp
                                                      );
                                                    }}
                                                    className={`${form.formCheckRadio}`}
                                                    style={{
                                                      width: "100%",
                                                    }}
                                                  />
                                                </div>
                                              </Form.Group>
                                            )}
                                          </Col>
                                        </Row>
                                        {Magma_HDI_General_Insurance_Quote ===
                                          selectedQuote?.insurer
                                            ?.leadSchemaName ||
                                        !panIndiaRiskLocation ? (
                                          <Row className="g-3 g-xl-4">
                                            <Col lg={6}>
                                              <FloatInput
                                                name={`RiskAddress`}
                                                label="Risk Address"
                                                type="text"
                                                value={
                                                  MagmaClassificationAnswer[
                                                    item.workerDetailsId
                                                  ]?.risk_location
                                                }
                                                onChange={(e) => {
                                                  let MagmaClassificationAnswerTmp =
                                                    {
                                                      ...MagmaClassificationAnswer,
                                                    };

                                                  MagmaClassificationAnswerTmp[
                                                    item.workerDetailsId
                                                  ] = {
                                                    ...MagmaClassificationAnswerTmp[
                                                      item.workerDetailsId
                                                    ],
                                                    risk_location:
                                                      e.target.value,
                                                  };

                                                  setMagmaClassificationAnswer(
                                                    MagmaClassificationAnswerTmp
                                                  );
                                                }}
                                              />
                                            </Col>
                                            <Col lg={6}>
                                              <Form.Group
                                                className={`selectDropDiv searchDropDiv ${
                                                  MagmaClassificationAnswer[
                                                    item.workerDetailsId
                                                  ]?.state_code
                                                    ? "selectedDropDiv"
                                                    : null
                                                }`}
                                              >
                                                <SelectSearch
                                                  options={stateList.map(
                                                    (item) => ({
                                                      name: item.state_name,
                                                      value: item.state_code,
                                                      data: item,
                                                    })
                                                  )}
                                                  name={`RiskState_${Math.random()
                                                    .toString(36)
                                                    .substr(2, 9)}`}
                                                  placeholder={`Select Risk State`}
                                                  value={
                                                    MagmaClassificationAnswer[
                                                      item.workerDetailsId
                                                    ]?.state_code
                                                  }
                                                  onChange={(value, option) => {
                                                    let MagmaClassificationAnswerTmp =
                                                      {
                                                        ...MagmaClassificationAnswer,
                                                      };

                                                    MagmaClassificationAnswerTmp[
                                                      item.workerDetailsId
                                                    ] = {
                                                      ...MagmaClassificationAnswerTmp[
                                                        item.workerDetailsId
                                                      ],
                                                      state_code: value,
                                                      state_name: option.name,
                                                      // Reset city and pincode when state changes
                                                      city_district_code: null,
                                                      city_district_name: null,
                                                      pincode: null,
                                                      pincode_id: null,
                                                    };
                                                    getCityListAPI(
                                                      option.data.id
                                                    );
                                                    setMagmaClassificationAnswer(
                                                      MagmaClassificationAnswerTmp
                                                    );
                                                    // Clear city and pincode lists
                                                    setCityList([]);
                                                    setPincodeList([]);
                                                  }}
                                                  search
                                                  required
                                                  renderValue={(valueProps) => (
                                                    <input
                                                      id={`employee-risk-state-input`}
                                                      className={`select-search-input ${
                                                        valueProps.className ||
                                                        ""
                                                      }`}
                                                      {...valueProps}
                                                    />
                                                  )}
                                                />
                                                <label>{`Risk State`}</label>
                                              </Form.Group>
                                            </Col>
                                            <Col lg={6}>
                                              <Form.Group
                                                className={`selectDropDiv searchDropDiv ${
                                                  MagmaClassificationAnswer[
                                                    item.workerDetailsId
                                                  ]?.city_district_code
                                                    ? "selectedDropDiv"
                                                    : null
                                                }`}
                                              >
                                                <SelectSearch
                                                  options={cityList.map(
                                                    (item) => ({
                                                      name: item.city_district_name,
                                                      value:
                                                        item.city_district_code,
                                                      data: item,
                                                    })
                                                  )}
                                                  name={`RiskCity_${Math.random()
                                                    .toString(36)
                                                    .substr(2, 9)}`}
                                                  placeholder={`Select Risk City`}
                                                  search
                                                  value={
                                                    MagmaClassificationAnswer[
                                                      item.workerDetailsId
                                                    ]?.city_district_code
                                                  }
                                                  onChange={(value, option) => {
                                                    let MagmaClassificationAnswerTmp =
                                                      {
                                                        ...MagmaClassificationAnswer,
                                                      };

                                                    MagmaClassificationAnswerTmp[
                                                      item.workerDetailsId
                                                    ] = {
                                                      ...MagmaClassificationAnswerTmp[
                                                        item.workerDetailsId
                                                      ],
                                                      city_district_code: value,
                                                      city_district_name:
                                                        option.name,
                                                      // Reset pincode when city changes
                                                      pincode: null,
                                                      pincode_id: null,
                                                    };
                                                    getPinCodeListAPI(
                                                      option.data.id
                                                    );
                                                    setMagmaClassificationAnswer(
                                                      MagmaClassificationAnswerTmp
                                                    );
                                                    // Clear pincode list
                                                    setPincodeList([]);
                                                  }}
                                                  required
                                                  disabled={
                                                    !MagmaClassificationAnswer[
                                                      item.workerDetailsId
                                                    ]?.state_code
                                                  }
                                                  renderValue={(valueProps) => (
                                                    <input
                                                      id={`employee-risk-city-input`}
                                                      className={`select-search-input ${
                                                        valueProps.className ||
                                                        ""
                                                      }`}
                                                      {...valueProps}
                                                    />
                                                  )}
                                                />
                                                <label>{`Risk City`}</label>
                                              </Form.Group>
                                            </Col>
                                            <Col lg={6}>
                                              <Form.Group
                                                className={`selectDropDiv searchDropDiv ${
                                                  MagmaClassificationAnswer[
                                                    item.workerDetailsId
                                                  ]?.pincode_id
                                                    ? "selectedDropDiv"
                                                    : null
                                                }`}
                                              >
                                                <SelectSearch
                                                  options={pincodeList.map(
                                                    (item) => ({
                                                      name: item.pincode,
                                                      //  name: item.pincode_locality +
                                                      //   ` (${item.pincode}) `,
                                                      value: item.id,
                                                      data: item,
                                                    })
                                                  )}
                                                  name={`RiskPinCode_${Math.random()
                                                    .toString(36)
                                                    .substr(2, 9)}`}
                                                  placeholder={`Select Risk pincode`}
                                                  search
                                                  value={
                                                    MagmaClassificationAnswer[
                                                      item.workerDetailsId
                                                    ]?.pincode_id
                                                  }
                                                  onChange={(value, option) => {
                                                    let MagmaClassificationAnswerTmp =
                                                      {
                                                        ...MagmaClassificationAnswer,
                                                      };

                                                    MagmaClassificationAnswerTmp[
                                                      item.workerDetailsId
                                                    ] = {
                                                      ...MagmaClassificationAnswerTmp[
                                                        item.workerDetailsId
                                                      ],
                                                      pincode:
                                                        option.data.pincode,
                                                      pincode_id: value,
                                                    };
                                                    setMagmaClassificationAnswer(
                                                      MagmaClassificationAnswerTmp
                                                    );
                                                  }}
                                                  required
                                                  disabled={
                                                    !MagmaClassificationAnswer[
                                                      item.workerDetailsId
                                                    ]?.city_district_code
                                                  }
                                                  renderValue={(valueProps) => (
                                                    <input
                                                      id={`employee-risk-pincode-input`}
                                                      className={`select-search-input ${
                                                        valueProps.className ||
                                                        ""
                                                      }`}
                                                      {...valueProps}
                                                    />
                                                  )}
                                                />
                                                <label>{`Risk Pincode Area`}</label>
                                              </Form.Group>
                                            </Col>
                                          </Row>
                                        ) : null}
                                      </Form>
                                    </div>
                                  </OrderFormCard>
                                </div>
                              </CollapsedCard>
                            );
                          })}
                        </div>
                      </Col>
                    </Row>
                  ) : (
                    <Row className="g-4">
                      {isSoleProprietor && (
                        <SoleProprietorFrom
                          soleProprietorDetails={soleProprietorDetails}
                          setSoleProprietorDetails={setSoleProprietorDetails}
                          error={error}
                          invalid={invalid}
                          setInvalid={setInvalid}
                          companyDetails={companyDetails}
                          setFileUploadLoading={setFileUploadLoading}
                        />
                      )}
                      <Col lg={12}>
                        <OrderFormCard>
                          <div className={form.commonForm}>
                            <Form>
                              <>
                                <div className="d-none d-lg-block">
                                  <ReviewCardHeading
                                    title={
                                      isSoleProprietor
                                        ? "Your Company KYC Details (Optional)"
                                        : "Your Company KYC Details"
                                    }
                                    description="Please upload an image or a PDF file of your PAN Card and your GST Certificate."
                                    border={true}
                                    size="medium"
                                    customClass="my-4"
                                  />
                                </div>
                                <div className="d-lg-none">
                                  <ReviewCardHeading
                                    title={
                                      isSoleProprietor
                                        ? "Your Company KYC Details (Optional)"
                                        : "Your Company KYC Details"
                                    }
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
                                      onChange={(e) =>
                                        handleChange(e, "gst_no")
                                      }
                                      isInvalid={
                                        invalid.gst_no ||
                                        (!isSoleProprietor &&
                                          error &&
                                          !companyDetails?.gst_no)
                                      }
                                      errors={
                                        !isSoleProprietor &&
                                        error &&
                                        !companyDetails.gst_no
                                          ? "Please enter GST Number"
                                          : invalid.gst_no
                                          ? "Please write correct GST Number"
                                          : ""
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
                                        <div
                                          className={`${form.formFileGroup}`}
                                        >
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
                                          error && !companyDetails.pan_no
                                            ? "Please enter PAN Number"
                                            : invalid.pan_no
                                            ? "Please write correct PAN Number"
                                            : ""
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
                            title={
                              isSoleProprietor
                                ? "Company Registration Details (Optional)"
                                : "Company Registration Details"
                            }
                            description="Please fill in these final details in order to secure your business with your new policy."
                            size="medium"
                            customClass="my-4"
                          />
                        </div>
                        <div className="d-lg-none">
                          <ReviewCardHeading
                            title={
                              isSoleProprietor
                                ? "Company Registration Details (Optional)"
                                : "Company Registration Details"
                            }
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
                                required={!isSoleProprietor}
                                value={companyDetails?.address}
                                onChange={(e) =>
                                  setCompanyDetails({
                                    ...companyDetails,
                                    address: e.target.value,
                                  })
                                }
                                isInvalid={
                                  !isSoleProprietor &&
                                  error &&
                                  !companyDetails?.address
                                }
                                errors={
                                  !isSoleProprietor &&
                                  error &&
                                  !companyDetails.address &&
                                  "* Please enter Address"
                                }
                                customClass="mb-4"
                              />
                              <Row>
                                <Col lg={6}>
                                  <FloatInput
                                    name="paymentPincode"
                                    label="Pincode"
                                    type="number"
                                    required={!isSoleProprietor}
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
                                      invalid.pincode ||
                                      (!isSoleProprietor &&
                                        error &&
                                        !companyDetails?.pincode)
                                    }
                                    errors={
                                      !isSoleProprietor &&
                                      error &&
                                      !companyDetails.pincode &&
                                      "* Please enter Pincode"
                                    }
                                  />
                                </Col>
                                <Col lg={6}>
                                  <FloatInput
                                    name="paymentPlace"
                                    label="Place of Incorporation"
                                    type="text"
                                    required={!isSoleProprietor}
                                    value={
                                      companyDetails?.place_of_incorporation
                                    }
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
                                      !isSoleProprietor &&
                                      error &&
                                      !companyDetails?.place_of_incorporation
                                    }
                                    errors={
                                      !isSoleProprietor &&
                                      error &&
                                      !companyDetails.place_of_incorporation &&
                                      "* Please enter Place of Incorporation"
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
                                        label={
                                          isSoleProprietor
                                            ? "Incorporation Date (Optional)"
                                            : "Incorporation Date"
                                        }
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
                                              !isSoleProprietor &&
                                                error &&
                                                !companyDetails?.incorporation_date
                                            )}
                                          />
                                        )}
                                        className={
                                          !isSoleProprietor &&
                                          error &&
                                          !companyDetails?.incorporation_date
                                            ? "is-invalid"
                                            : ""
                                        }
                                      />
                                      {!isSoleProprietor &&
                                        error &&
                                        !companyDetails.incorporation_date && (
                                          <>
                                            <span
                                              id="error-incorporation-date"
                                              className="small text-danger"
                                            >
                                              * Please select Incorporation Date
                                            </span>
                                          </>
                                        )}
                                    </LocalizationProvider>
                                  </Form.Group>
                                </Col>
                              </Row>
                            </Form>
                          </div>
                        </OrderFormCard>
                      </Col>
                    </Row>
                  )}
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
        <InsurerLoaderPopup show={loading && activeStep === 2} />
        <FooterPlain />
      </section>
    </>
  );
}
