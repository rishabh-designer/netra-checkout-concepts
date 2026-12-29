import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  isEmpty,
  isNumeric,
  isValidPAN,
  isValidGST,
  isValidPincode,
  isValidAadhaar,
  isValidVoterID,
  isValidDrivingLicense,
  isValidPassport,
  isValidEmail,
} from "@/utils/validation";
import { useSearchParams } from "next/navigation";
import {
  getSessionStorage,
  resolveCompanyUuid,
  resolveQuoteUuid,
  SessionItem,
} from "@/utils";
import StateContext from "@/StateContext";
import {
  fileUploadCompanyDocuments,
  getCompanyDetailsByUUID,
  initiateCholaPayment,
  initiateFuturePayment,
  initiateHdfcPayment,
  initiateIciciPayment,
  initiateInsurerPayment,
  initiateMagmaPayment,
  saveCompanyDetails,
  updateAlternateContactPersonDetails,
  updateCompanyDetails,
  updateUserDetails,
  verifyHdfcCersaiKycOtp,
  getDocumentNumberOCR,
  fileUploadCompanyDocumentsAndOCR, // Added OCR function import
} from "@/services/paymentService";
import {
  readToken,
  userDetails as getUserDetails,
} from "@/services/clientService";
import { toast } from "react-toastify";
import { updateMagmaClassificationAnswer } from "@/services/tpService";
import {
  Future_Generali_India_Insurance_Quote,
  Magma_HDI_General_Insurance_Quote,
  Cholamandalam_MS_General_Insurance_Quote,
  Go_Digit_General_Insurance_Quote,
  isHdfcErgoQuote,
  isIciciLombardQuote,
} from "@/utils";
import dayjs from "dayjs";
import { useRouter } from "next/router";
import { DOCUMENT_TYPE } from "@/constant";
import { getWCUpdatePremium } from "@/services/wcService";
import { saveMOPProjectDetailsService } from "@/services/marineService";

import {
  normalizeFutureGeneraliOrderSummary,
  trimFutureGeneraliPaymentForm,
} from "@/utils/futureGeneraliPayment";
// Create context
const PurchaseFlowContext = createContext();

// Step constants for better readability and maintainability
export const STEP_CONSTANTS = {
  PRIMARY_DETAILS: "Primary Policy Details",
  PROJECT_DETAILS: "Project Details",
  MOP_PROJECT_DETAILS: "Marine Project Details",
  COMPANY_DETAILS: "Company Details",
  KYC_DETAILS: "KYC Details",
  REVIEW: "Review Details",
};

// Custom hook to use the context
export const usePurchaseFlow = () => {
  const context = useContext(PurchaseFlowContext);
  if (!context) {
    throw new Error(
      "usePurchaseFlow must be used within a PurchaseFlowProvider",
    );
  }
  return context;
};

// Provider component
export const PurchaseFlowProvider = ({ children }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const quote_uuid = resolveQuoteUuid(searchParams.get("quote_uuid"));
  const company_uuid = resolveCompanyUuid(searchParams.get("company_uuid"));
  const queryUserUuid = searchParams.get("user_uuid");
  const storedUserUuid =
    typeof window !== "undefined"
      ? getSessionStorage(SessionItem.USER_UUID)
      : "";
  const userUuid = queryUserUuid || storedUserUuid || "";
  const {
    currentClient,
    setCurrentClient,
    selectedQuote,
    currentProductId,
    setSelectedQuote,
    setSelectedInsurer,
    setInsurerQuote,
  } = useContext(StateContext);
  const [isLoading, setIsLoading] = useState(false);
  const isRedirectingToOtpFlow = useRef(false);
  const isHdfcErgoSelected = isHdfcErgoQuote(selectedQuote);
  const isMopCholaSelected =
    Number(currentProductId) === 17 &&
    selectedQuote?.insurer?.leadSchemaName ===
      Cholamandalam_MS_General_Insurance_Quote;
  const isIciciSelected = isIciciLombardQuote(selectedQuote);

  // Steps configuration with key and page title
  const stepsConfig = [
    {
      key: STEP_CONSTANTS.PRIMARY_DETAILS,
      page_title: "Primary Policy Details",
    },
    ...(currentProductId === 7
      ? [
          {
            key: STEP_CONSTANTS.PROJECT_DETAILS,
            page_title: "Project Details",
          },
        ]
      : []),
    ...(currentProductId === 17
      ? [
          {
            key: STEP_CONSTANTS.MOP_PROJECT_DETAILS,
            page_title: "Project Details",
          },
        ]
      : []),
    {
      key: STEP_CONSTANTS.COMPANY_DETAILS,
      page_title: "Company Details",
    },
    {
      key: STEP_CONSTANTS.KYC_DETAILS,
      page_title: "Complete KYC",
    },
    {
      key: STEP_CONSTANTS.REVIEW,
      page_title: "Review Details",
    },
  ];

  const [userDetails, setUserDetails] = useState({
    user_name: "",
    company_uuid: "",
    company_name: "",
    mobile: "",
    email: "",
  });

  const [alternateContactPerson, setAlternateContactPerson] = useState(false);

  const [alternateContactPersonDetails, setAlternateContactPersonDetails] =
    useState({
      buyer_name: "",
      buyer_email: "",
      buyer_mobile: "",
    });

  // Worker details state (simplified)
  const [workerDetails, setWorkerDetails] = useState({
    worker_details_id: "",
    totalEmployees: "",
    totalSalary: "",
    occupancy: "",
    occupancy_id: "",
    workerType: {},
    address: "",
    state: {},
    city: {},
    pincode: {},
    iciciCovers: {
      cashlessFacility: false,
      occupationalDiseaseCover: false,
      subContractorCoverage: false,
      compressedAirDiseaseExtensionCover: false,
      terrorismCover: false,
    },
  });

  // Project details state
  const [projectDetails, setProjectDetails] = useState({
    panIndiaRiskLocation: false,
    workerTypeList: [],
    stateList: [],
    cityList: [],
    pincodeList: [],
    invalid: {},
    error: false,
  });

  // Marine project details state
  const [mopProjectDetails, setMopProjectDetails] = useState({
    data: {
      toPortCityName: "",
      commodityInvoiceDate: "",
      fromPortCityName: "",
      voyageTo: "",
      commodityInvoiceNumber: "",
      cargoDocumentDate: "",
      commodityPacking: "",
      cargoDocumentNumber: "",
      toPortCountryName: "",
      departureDate: "",
      voyageFrom: "",
      fromPortCountryName: "",
      basicCoverageDeductible: "",
    },
    invalid: {},
    error: false,
  });

  // Simple state management instead of reducer
  const [currentStep, setCurrentStep] = useState(
    STEP_CONSTANTS.PRIMARY_DETAILS,
  );
  const [isReviewConfirmed, setIsReviewConfirmed] = useState(false);
  const [hasSoleProprietorGSTIN, setHasSoleProprietorGSTIN] = useState();
  const [showSoleProprietorGSTModal, setShowSoleProprietorGSTModal] =
    useState(false);

  // Company details state - separated into multiple states for better management
  const [isSoleProprietor, setIsSoleProprietor] = useState(false);
  const [isSoleHaveGST, setIsSoleHaveGST] = useState(false);
  const [showKYCFailure, setShowKYCFailure] = useState(false);
  const [kycFailureVariant, setKycFailureVariant] = useState("retryable");
  const [showRetryKYCModal, setShowRetryKYCModal] = useState(false);
  const [retryKYCStep, setRetryKYCStep] = useState(
    STEP_CONSTANTS.PRIMARY_DETAILS,
  );
  const [isHideShipmentInfo, setIsHideShipmentInfo] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && window.sessionStorage) {
      const soleProprietor = sessionStorage.getItem("isSoleProprietor");
      if (setIsSoleProprietor) {
        setIsSoleProprietor(
          soleProprietor && soleProprietor !== "undefined"
            ? JSON.parse(soleProprietor)
            : false,
        );
      }

      const mx_gst_registration_certificate = sessionStorage.getItem(
        "mx_gst_registration_certificate",
      );
      if (setIsSoleHaveGST) {
        setIsSoleHaveGST(
          mx_gst_registration_certificate &&
            mx_gst_registration_certificate !== "undefined"
            ? JSON.parse(mx_gst_registration_certificate)
            : false,
        );
      }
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

  const [fileName, setFileName] = useState({});
  const [companyInvalid, setCompanyInvalid] = useState({});
  const [companyError, setCompanyError] = useState(false);
  const [fileUploadLoading, setFileUploadLoading] = useState(false);
  const shouldCollectSoleProprietorAddress = [
    Cholamandalam_MS_General_Insurance_Quote,
    Go_Digit_General_Insurance_Quote,
  ].includes(selectedQuote?.insurer?.leadSchemaName) || isIciciSelected;

  const handleRetryKYC = () => {
    setKycFailureVariant("retryable");
    setShowKYCFailure(false);
    setShowRetryKYCModal(true);
    setRetryKYCStep(STEP_CONSTANTS.PRIMARY_DETAILS);
  };

  const closeRetryKYCModal = () => {
    setShowRetryKYCModal(false);
    setShowKYCFailure(true);
  };

  // KYC details state
  const [kycDetails, setKycDetails] = useState({
    invalid: {},
    error: false,
  });

  const [validationErrors, setValidationErrors] = useState({});

  useEffect(() => {
    if (currentClient?.id) {
      const companyJSON = sessionStorage.getItem("_company");
      const company = JSON.parse(companyJSON);
      setUserDetails({
        user_name: currentClient?.name,
        company_uuid: company?.company_uuid || company_uuid,
        company_name: currentClient?.companyName || company?.companyName,
        mobile: currentClient?.mobile,
        email: currentClient?.email,
      });
    }
  }, [currentClient?.companyName, currentClient?.id]);

  // Sync currentStep with URL parameter when router is ready
  useEffect(() => {
    if (router.isReady) {
      const urlStep = router.query.step;
      setIsLoading(false);
      setShowInsurerLoader(false);
      if (urlStep && Object.values(STEP_CONSTANTS).includes(urlStep)) {
        setCurrentStep(urlStep);
      } else {
        setCurrentStep(STEP_CONSTANTS.PRIMARY_DETAILS);
      }
    }
  }, [router.isReady, router.query.step]);

  // Update the setCurrentStep function to work with step constants and URL params
  const setStep = (step) => {
    // Pass `as` to keep the visible URL: under the BimaNetra rewrite,
    // router.pathname is /netra-ui/checkout, which 404s on reload.
    const query = { ...router.query, step };
    const path = router.asPath.split(/[?#]/)[0];
    const search = new URLSearchParams();
    Object.entries(query).forEach(([key, value]) => {
      [].concat(value ?? []).forEach((v) => search.append(key, v));
    });
    router.replace({ pathname: router.pathname, query }, `${path}?${search.toString()}`, { shallow: true });

    // Update state
    setCurrentStep(step);
  };

  const getCompanyDetails = useCallback(async ({ force = false } = {}) => {
    const selectedCompanyUuid = currentClient?.company_uuid || company_uuid;

    if (
      selectedCompanyUuid &&
      !isRedirectingToOtpFlow.current &&
      (force || currentStep === STEP_CONSTANTS.COMPANY_DETAILS)
    ) {
      const res = await getCompanyDetailsByUUID(selectedCompanyUuid);
      if (res?.status === 401 || res?.statusCode === 401) {
        isRedirectingToOtpFlow.current = true;
        router.push(
          `/quotes?o_flow=true&quote_uuid=${quote_uuid}&company_uuid=${selectedCompanyUuid}`,
        );
        return;
      }

      if (res.id) {
        setCompanyDetails(res);
        setCompanyInvalid({});
        setFileName({
          gst_file: res?.gst_file?.substring(res.gst_file.lastIndexOf("/") + 1),
          pan_card: res?.pan_card?.substring(res.pan_card.lastIndexOf("/") + 1),
          document_file_1:
            res?.sole_proprietor_details?.sole_proprietor_documents[0]?.document_file_1?.substring(
              res?.sole_proprietor_details?.sole_proprietor_documents[0]?.document_file_1.lastIndexOf(
                "/",
              ) + 1,
            ),
          document_file_2:
            res?.sole_proprietor_details?.sole_proprietor_documents[0]?.document_file_2?.substring(
              res?.sole_proprietor_details?.sole_proprietor_documents[0]?.document_file_2.lastIndexOf(
                "/",
              ) + 1,
            ),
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
      } else {
        setCompanyDetails({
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
        setSoleProprietorDetails({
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
      }
    }
  }, [
    company_uuid,
    currentClient?.company_uuid,
    currentStep,
    quote_uuid,
    router,
  ]);

  useEffect(() => {
    getCompanyDetails();
  }, [getCompanyDetails]);

  const hasUserDetails = useCallback(
    () =>
      Boolean(
        userDetails?.user_name &&
          userDetails?.company_name &&
          userDetails?.mobile &&
          userDetails?.email,
      ),
    [userDetails],
  );

  const hasCompanyDetails = useCallback(() => {
    if (isSoleProprietor && !isSoleHaveGST) {
      return Boolean(
        soleProprietorDetails?.pan_number ||
          soleProprietorDetails?.document_number,
      );
    }

    return Boolean(
      companyDetails?.id ||
        companyDetails?.address ||
        companyDetails?.pincode ||
        companyDetails?.pan_no ||
        companyDetails?.gst_no,
    );
  }, [companyDetails, isSoleHaveGST, isSoleProprietor, soleProprietorDetails]);

  const refreshReviewDetails = useCallback(async () => {
    if (currentStep !== STEP_CONSTANTS.REVIEW) return;

    if (!hasUserDetails()) {
      let client = currentClient;
      let company = {};

      if (typeof window !== "undefined" && window.sessionStorage) {
        try {
          const storedClient = sessionStorage.getItem("currentClient");
          client =
            client?.id || !storedClient ? client : JSON.parse(storedClient);
          company = JSON.parse(sessionStorage.getItem("_company")) || {};
        } catch (error) {
          company = {};
        }
      }

      if (!client?.id && typeof window !== "undefined" && readToken()) {
        const fetchedClient = await getUserDetails();
        if (fetchedClient?.id) {
          client = fetchedClient;
        }
      }

      if (client?.id) {
        const hydratedClient = { ...client, ...company };
        setCurrentClient(hydratedClient);
        setUserDetails({
          user_name: hydratedClient?.name,
          company_uuid: hydratedClient?.company_uuid || company_uuid,
          company_name: hydratedClient?.companyName,
          mobile: hydratedClient?.mobile,
          email: hydratedClient?.email,
        });
      }
    }

    if (!hasCompanyDetails()) {
      await getCompanyDetails({ force: true });
    }
  }, [
    company_uuid,
    currentClient,
    currentStep,
    getCompanyDetails,
    hasCompanyDetails,
    hasUserDetails,
    setCurrentClient,
  ]);

  const [errors, setErrors] = useState({
    user_name: "",
    email: "",
    company_name: "",
    buyer_name: "",
    buyer_mobile: "",
    buyer_email: "",
  });

  const handleStep1Change = (name, e) => {
    if (name === "user_name") handleNameChange(e);
    else if (name === "company_name") {
      setUserDetails((prev) => ({
        ...prev,
        company_name: e.target.value,
      }));

      if (e.target.value.length < 3) {
        setErrors((prev) => ({
          ...prev,
          company_name: "Company name must be atleast 3 characters",
        }));
      } else {
        setErrors((prev) => ({
          ...prev,
          company_name: "",
        }));
      }
    } else if (name === "mobile") {
      setUserDetails((prev) => ({
        ...prev,
        mobile: e.target.value,
      }));
    } else if (name === "email") {
      setUserDetails((prev) => ({
        ...prev,
        email: e.target.value,
      }));

      if (!isValidEmail(e.target.value)) {
        setErrors((prev) => ({
          ...prev,
          email: "Email is not valid",
        }));
      } else {
        setErrors((prev) => ({
          ...prev,
          email: "",
        }));
      }
    } else if (
      name === "buyer_name" ||
      name === "buyer_mobile" ||
      name === "buyer_email"
    ) {
      handleInputChangeAlternate(name, e);
    } else if (name === "alternateContactPerson") {
      setAlternateContactPerson(e);
    }
  };

  const handleNameChange = (e) => {
    const input = e.target.value;

    // Only allow letters and spaces
    const filtered = input.replace(/[^A-Za-z\s]/g, "");

    setUserDetails((prev) => ({
      ...prev,
      user_name: filtered,
    }));

    if (filtered.length >= 3) {
      setErrors((prev) => ({ ...prev, user_name: "" }));
    } else {
      setErrors((prev) => ({
        ...prev,
        user_name: "Name must be at least 3 characters long",
      }));
    }
  };

  const handleInputChangeAlternate = (name, e) => {
    const { value } = e.target;

    setAlternateContactPersonDetails({
      ...alternateContactPersonDetails,
      [name]: value,
    });

    if (name === "buyer_name") {
      if (value.length < 3) {
        setErrors((prev) => ({
          ...prev,
          buyer_name: "Name must be at least 3 characters long",
        }));
      } else {
        setErrors((prev) => ({
          ...prev,
          buyer_name: "",
        }));
      }
    } else if (name === "buyer_email") {
      if (!isValidEmail(value)) {
        setErrors((prev) => ({
          ...prev,
          buyer_email: "Email is not valid",
        }));
      } else {
        setErrors((prev) => ({
          ...prev,
          buyer_email: "",
        }));
      }
    } else if (name === "buyer_mobile") {
      if (!isNumeric(value) || value.length < 10 || value.length > 10) {
        setErrors((prev) => ({
          ...prev,
          buyer_mobile: "Mobile Number is not valid",
        }));
      } else {
        setErrors((prev) => ({
          ...prev,
          buyer_mobile: "",
        }));
      }
    }
  };

  //   step 1 validate
  const validate = () => {
    let valid = true;
    const newErrors = {
      user_name: "",
      company_name: "",
    };

    const name = userDetails.user_name?.trim();
    const company = userDetails.company_name?.trim();

    if (!name) {
      newErrors.user_name = "Name is required";
      valid = false;
    } else if (name.length < 3) {
      newErrors.user_name = "Name must be at least 3 characters";
      valid = false;
    }

    if (!company) {
      newErrors.company_name = "Business name is required.";
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  //   step 1 validate
  const validateAlternateContact = () => {
    const { buyer_name, buyer_email, buyer_mobile } =
      alternateContactPersonDetails;
    const newErrors = {
      buyer_name: "",
      buyer_email: "",
      buyer_mobile: "",
    };

    // Validate name
    if (!buyer_name.trim()) {
      newErrors.buyer_name = "Name is required.";
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!buyer_email.trim()) {
      newErrors.buyer_email = "Email is required.";
    } else if (!emailRegex.test(buyer_email.trim())) {
      newErrors.buyer_email = "Invalid email format.";
    }

    // Validate mobile
    const mobileRegex = /^\d{10}$/;
    if (!buyer_mobile.trim()) {
      newErrors.buyer_mobile = "Mobile number is required.";
    } else if (!mobileRegex.test(buyer_mobile.trim())) {
      newErrors.buyer_mobile = "Mobile number must be 10 digits.";
    }

    setErrors(newErrors);

    // Return boolean for convenience
    return Object.values(newErrors).every((err) => err === "");
  };

  //   step 1 save
  const handleSaveAlternateContact = async () => {
    if (validateAlternateContact()) {
      setIsLoading(true);
      const res = await updateAlternateContactPersonDetails({
        buyer_name: alternateContactPersonDetails.buyer_name.trim(),
        buyer_email: alternateContactPersonDetails.buyer_email.trim(),
        buyer_mobile: alternateContactPersonDetails.buyer_mobile.trim(),
        quote_uuid,
      });

      setIsLoading(false);
      if (res) {
        if (res.status === 400) {
          toast.error(res.message);
        } else {
          toast.success(
            "Alternate Contact Person Details Updated Successfully!",
          );
          moveToNextStep();
        }
      }
    }
  };

  //   step 1 save
  const handleContinue = async () => {
    if (!validate()) return;
    setIsLoading(true);

    const res = await updateUserDetails({
      user_name: userDetails.user_name.trim(),
      company_uuid: userDetails.company_uuid || company_uuid,
      company_name: userDetails.company_name.trim(),
      email: userDetails.email.trim(),
    });

    await updateAlternateContactPersonDetails({
      buyer_name: "",
      buyer_email: "",
      buyer_mobile: "",
      quote_uuid,
    });

    setIsLoading(false);
    if (res) {
      if (res.statusCode === 400) {
        return;
      } else {
        toast.success("User details updated successfully");
        setCurrentClient({
          ...currentClient,
          name: userDetails.user_name,
          companyName: userDetails.company_name,
          email: userDetails.email,
        });
        moveToNextStep();
      }
    }
  };

  // Marine project details actions
  const updateMopWorkerDetails = (data) => {
    setMopProjectDetails((prev) => ({
      ...prev,
      data: { ...prev.data, ...data },
    }));
  };

  const setMopProjectInvalid = (data) => {
    setMopProjectDetails((prev) => ({ ...prev, invalid: data }));
  };

  const setMopProjectError = (data) => {
    setMopProjectDetails((prev) => ({ ...prev, error: data }));
  };

  // Optimized isContinueDisabled function using useMemo
  const isContinueDisabled = useMemo(() => {
    // Validation logic for each step
    switch (currentStep) {
      case STEP_CONSTANTS.PRIMARY_DETAILS:
        // For step 1, validate user details
        if (alternateContactPerson) {
          const { buyer_name, buyer_email, buyer_mobile } =
            alternateContactPersonDetails;

          // Check if all required fields are filled correctly
          return (
            !buyer_name?.trim() ||
            buyer_name.length < 3 ||
            !buyer_email?.trim() ||
            !buyer_mobile?.trim() ||
            buyer_mobile.length !== 10 ||
            !/^\d{10}$/.test(buyer_mobile) ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyer_email)
          );
        } else {
          const { user_name, company_name, email } = userDetails;
          // Check if all required fields are filled correctly
          return (
            !email?.trim() ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
            !user_name?.trim() ||
            user_name.length < 3 ||
            !company_name?.trim()
          );
        }

      case STEP_CONSTANTS.PROJECT_DETAILS:
        // For step 2, validate worker details
        const { totalEmployees, totalSalary, workerType } = workerDetails;
        const { panIndiaRiskLocation } = projectDetails;

        // Basic validation for employee count and salary
        let isInvalid =
          !totalEmployees ||
          !totalSalary ||
          isNaN(totalEmployees) ||
          isNaN(totalSalary) ||
          totalEmployees <= 0 ||
          !totalSalary ||
          totalSalary <= 0 ||
          parseInt(totalSalary) < 5000;

        if (
          selectedQuote?.insurer?.leadSchemaName ===
            Cholamandalam_MS_General_Insurance_Quote ||
          isIciciSelected
        ) {
          isInvalid = isInvalid || !workerType?.value;
        }

        // If panIndiaRiskLocation is false, validate risk address fields
        if (!panIndiaRiskLocation) {
          const { address, state, city, pincode } = workerDetails;
          isInvalid =
            isInvalid ||
            !address?.trim() ||
            !state?.value ||
            !city?.value ||
            !pincode?.value;
        }
        return isInvalid;

      case STEP_CONSTANTS.MOP_PROJECT_DETAILS:
        const {
          data: {
            toPortCityName,
            commodityInvoiceDate,
            fromPortCityName,
            voyageTo,
            commodityInvoiceNumber,
            cargoDocumentDate,
            commodityPacking,
            cargoDocumentNumber,
            toPortCountryName,
            departureDate,
            voyageFrom,
            fromPortCountryName,
            basicCoverageDeductible,
          },
        } = mopProjectDetails;

        let isInvalidMop =
          !voyageTo ||
          !commodityInvoiceNumber ||
          !commodityPacking ||
          !cargoDocumentNumber ||
          !voyageFrom ||
          !commodityInvoiceDate ||
          !cargoDocumentDate ||
          !departureDate ||
          !dayjs(commodityInvoiceDate).isValid() ||
          !dayjs(cargoDocumentDate).isValid() ||
          !dayjs(departureDate).isValid() ||
          !dayjs(commodityInvoiceDate).isAfter(dayjs("01/01/2000")) ||
          !dayjs(cargoDocumentDate).isAfter(dayjs("01/01/2000")) ||
          !dayjs(departureDate).isAfter(dayjs("01/01/2000")) ||
          dayjs(cargoDocumentDate).isAfter(dayjs()) ||
          !basicCoverageDeductible;

        if (!isHideShipmentInfo)
          isInvalidMop =
            isInvalidMop ||
            !toPortCityName?.value ||
            !fromPortCityName?.value ||
            !toPortCountryName?.value ||
            !fromPortCountryName?.value;

        return isInvalidMop;

      case STEP_CONSTANTS.COMPANY_DETAILS:
        // For step 3, validate company details
        const {
          address,
          place_of_incorporation,
          pincode,
          area_code,
          incorporation_date,
        } = companyDetails;

        // If sole proprietor, fewer fields are required
        if (isSoleProprietor && !isSoleHaveGST) {
          const {
            marital_status,
            dob,
            gender,
            occupation,
            salutation,
            pan_number,
          } = soleProprietorDetails;
          if (!pan_number?.trim() || !isValidPAN(pan_number)) {
            return true;
          }
          let isInvalid = false;
          const MIN_AGE = 18;
          const MAX_AGE = 100;

          if (dayjs(dob).isValid()) {
            const age = dayjs().diff(dayjs(dob), "year");

            if (age < MIN_AGE) {
              isInvalid = true;
              setCompanyError({
                dob: `Age must be at least ${MIN_AGE} years`,
              });
            } else if (age > MAX_AGE) {
              isInvalid = true;
              setCompanyError({
                dob: `Age must not be more than ${MAX_AGE} years`,
              });
            } else {
              isInvalid = false;
              setCompanyError({
                dob: "",
              });
            }
          } else {
            isInvalid = true;
            setCompanyError({
              dob: "Invalid date of birth",
            });
          }

          if (shouldCollectSoleProprietorAddress) {
            isInvalid =
              isInvalid ||
              !address?.trim() ||
              !pincode?.trim() ||
              pincode.length !== 6;
          }

          if (isMopCholaSelected) {
            isInvalid = isInvalid || !area_code;
          }

          isInvalid =
            isInvalid ||
            isEmpty(marital_status) ||
            isEmpty(gender) ||
            isEmpty(occupation) ||
            isEmpty(salutation);

          return isInvalid;
        }

        // For companies, validate all required fields
        let isCompanyInvalid =
          !address?.trim() ||
          !place_of_incorporation?.trim() ||
          !pincode?.trim() ||
          !dayjs(incorporation_date).isValid() ||
          pincode.length !== 6;

        // Additional validation for Cholamandalam insurer
        if (
          selectedQuote?.insurer?.leadSchemaName ===
          Cholamandalam_MS_General_Insurance_Quote
        ) {
          isCompanyInvalid = isCompanyInvalid || !area_code;
        }

        return isCompanyInvalid;

      case STEP_CONSTANTS.KYC_DETAILS:
        if (isSoleProprietor && !isSoleHaveGST) {
          const {
            document_type,
            document_number,
            document_file_1,
            document_file_2,
          } = soleProprietorDetails;

          if (
            !document_type ||
            !document_number?.trim() ||
            !document_file_1 ||
            !document_file_2 ||
            (isIciciSelected && !companyDetails.pan_card)
          ) {
            return true;
          }

          if (document_type === DOCUMENT_TYPE.AADHAR_CARD) {
            return !isValidAadhaar(document_number);
          }

          if (document_type === DOCUMENT_TYPE.DRIVING_LICENSE) {
            return !isValidDrivingLicense(document_number);
          }

          if (document_type === DOCUMENT_TYPE.VOTER_ID) {
            return !isValidVoterID(document_number);
          }

          if (document_type === DOCUMENT_TYPE.PASSPORT) {
            return !isValidPassport(document_number);
          }

          return false;
        }

        const { gst_no, pan_no, gst_file, pan_card } = companyDetails;
        const isFutureGeneraliQuote =
          selectedQuote?.insurer?.leadSchemaName ===
          Future_Generali_India_Insurance_Quote;
        if (!gst_no?.trim() || !isValidGST(gst_no)) {
          return true;
        }
        if (!pan_no?.trim() || !isValidPAN(pan_no)) {
          return true;
        }

        // GST upload is mandatory for every insurer. Future Generali and
        // ICICI also require the PAN card upload.
        if ((isFutureGeneraliQuote || isIciciSelected) && !pan_card) {
          return true;
        }
        if (!gst_file) {
          return true;
        }

        return false;

      case STEP_CONSTANTS.REVIEW:
        return !isReviewConfirmed;

      default:
        return false;
    }
  }, [
    currentStep,
    userDetails,
    alternateContactPerson,
    alternateContactPersonDetails,
    workerDetails,
    companyDetails,
    kycDetails,
    projectDetails.panIndiaRiskLocation,
    isReviewConfirmed,
    soleProprietorDetails,
    selectedQuote,
    mopProjectDetails,
    isHideShipmentInfo,
    isMopCholaSelected,
    shouldCollectSoleProprietorAddress,
  ]);

  const isContinueDisabledEdit = useCallback(
    (reviewEdit) => {
      // Validation logic for each step
      const {
        gst_no,
        pan_no,
        gst_file,
        pan_card,
        address,
        place_of_incorporation,
        incorporation_date,
        pincode,
        area_code,
      } = companyDetails;
      switch (reviewEdit) {
        case STEP_CONSTANTS.PRIMARY_DETAILS:
          // For step 1, validate user details
          if (alternateContactPerson) {
            const { buyer_name, buyer_email, buyer_mobile } =
              alternateContactPersonDetails;

            // Check if all required fields are filled correctly
            return (
              !buyer_name?.trim() ||
              !buyer_email?.trim() ||
              !buyer_mobile?.trim() ||
              buyer_mobile.length !== 10 ||
              !/^\d{10}$/.test(buyer_mobile) ||
              !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyer_email)
            );
          } else {
            const { user_name, company_name, email } = userDetails;
            // Check if all required fields are filled correctly
            return (
              !email?.trim() ||
              !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
              !user_name?.trim() ||
              user_name.length < 3 ||
              !company_name?.trim()
            );
          }
        case STEP_CONSTANTS.PROJECT_DETAILS:
          // For step 2, validate worker details
          const { totalEmployees, totalSalary, workerType } = workerDetails;
          const { panIndiaRiskLocation } = projectDetails;

          // Basic validation for employee count and salary
          let isInvalid =
            !totalEmployees ||
            !totalSalary ||
            isNaN(totalEmployees) ||
            isNaN(totalSalary) ||
            totalEmployees <= 0 ||
            totalSalary <= 0;

          if (
            selectedQuote?.insurer?.leadSchemaName ===
              Cholamandalam_MS_General_Insurance_Quote ||
            isIciciSelected
          ) {
            isInvalid = isInvalid || !workerType?.value;
          }

          // If panIndiaRiskLocation is false, validate risk address fields
          if (!panIndiaRiskLocation) {
            const { address, state, city, pincode } = workerDetails;
            isInvalid =
              isInvalid ||
              !address?.trim() ||
              !state?.value ||
              !city?.value ||
              !pincode?.value;
          }
          return isInvalid;

        case STEP_CONSTANTS.MOP_PROJECT_DETAILS:
          const {
            data: {
              toPortCityName,
              commodityInvoiceDate,
              fromPortCityName,
              voyageTo,
              commodityInvoiceNumber,
              cargoDocumentDate,
              commodityPacking,
              cargoDocumentNumber,
              toPortCountryName,
              departureDate,
              voyageFrom,
              fromPortCountryName,
              basicCoverageDeductible,
            },
          } = mopProjectDetails;

          let isInvalidMop =
            !voyageTo ||
            !commodityInvoiceNumber ||
            !commodityPacking ||
            !cargoDocumentNumber ||
            !voyageFrom ||
            !commodityInvoiceDate ||
            !cargoDocumentDate ||
            !departureDate ||
            !dayjs(commodityInvoiceDate).isValid() ||
            !dayjs(cargoDocumentDate).isValid() ||
            !dayjs(departureDate).isValid() ||
            !dayjs(commodityInvoiceDate).isAfter(dayjs("01/01/2000")) ||
            !dayjs(cargoDocumentDate).isAfter(dayjs("01/01/2000")) ||
            !dayjs(departureDate).isAfter(dayjs("01/01/2000")) ||
            dayjs(cargoDocumentDate).isAfter(dayjs()) ||
            !basicCoverageDeductible;

          if (!isHideShipmentInfo)
            isInvalidMop =
              isInvalidMop ||
              !toPortCityName?.value ||
              !fromPortCityName?.value ||
              !toPortCountryName?.value ||
              !fromPortCountryName?.value;

          return isInvalidMop;

        case STEP_CONSTANTS.COMPANY_DETAILS:
          // For step 3, validate company details

          // If sole proprietor, fewer fields are required
          if (isSoleProprietor && !isSoleHaveGST) {
            const {
              marital_status,
              dob,
              gender,
              occupation,
              salutation,
              pan_number,
            } = soleProprietorDetails;
            if (!pan_number?.trim() || !isValidPAN(pan_number)) {
              return true;
            }
            let isInvalid = false;
            const MIN_AGE = 18;
            const MAX_AGE = 100;

            if (dayjs(dob).isValid()) {
              const age = dayjs().diff(dayjs(dob), "year");

              if (age < MIN_AGE) {
                isInvalid = true;
                setCompanyError({
                  dob: `Age must be at least ${MIN_AGE} years`,
                });
              } else if (age > MAX_AGE) {
                isInvalid = true;
                setCompanyError({
                  dob: `Age must not be more than ${MAX_AGE} years`,
                });
              } else {
                isInvalid = false;
                setCompanyError({
                  dob: "",
                });
              }
            } else {
              isInvalid = true;
              setCompanyError({
                dob: "Invalid date of birth",
              });
            }

            if (shouldCollectSoleProprietorAddress) {
              isInvalid =
                !address?.trim() || !pincode?.trim() || pincode.length !== 6;
            }

            isInvalid =
              isInvalid ||
              isEmpty(marital_status) ||
              isEmpty(gender) ||
              isEmpty(occupation) ||
              isEmpty(salutation);

            return isInvalid;
          }

          if (!pan_no?.trim() || !isValidPAN(pan_no)) {
            return true;
          }
          // For companies, validate all required fields
          let isCompanyInvalid =
            !address?.trim() ||
            !place_of_incorporation?.trim() ||
            !dayjs(incorporation_date).isValid() ||
            !pincode?.trim() ||
            pincode.length !== 6;

          // Additional validation for Cholamandalam insurer
          if (
            selectedQuote?.insurer?.leadSchemaName ===
            Cholamandalam_MS_General_Insurance_Quote
          ) {
            isCompanyInvalid = isCompanyInvalid || !area_code;
          }

          return isCompanyInvalid;

        case STEP_CONSTANTS.KYC_DETAILS:
          if (isSoleProprietor && !isSoleHaveGST) {
            const {
              document_type,
              document_number,
              document_file_1,
              document_file_2,
            } = soleProprietorDetails;

            if (
              !document_type ||
              !document_number?.trim() ||
              !document_file_1 ||
              !document_file_2 ||
              (isIciciSelected && !companyDetails.pan_card)
            ) {
              return true;
            }

            if (document_type === DOCUMENT_TYPE.AADHAR_CARD) {
              return !isValidAadhaar(document_number);
            }

            if (document_type === DOCUMENT_TYPE.DRIVING_LICENSE) {
              return !isValidDrivingLicense(document_number);
            }

            if (document_type === DOCUMENT_TYPE.VOTER_ID) {
              return !isValidVoterID(document_number);
            }

            if (document_type === DOCUMENT_TYPE.PASSPORT) {
              return !isValidPassport(document_number);
            }

            return false;
          }

          const isFutureGeneraliQuote =
            selectedQuote?.insurer?.leadSchemaName ===
            Future_Generali_India_Insurance_Quote;

          if (!gst_no?.trim() || !isValidGST(gst_no)) {
            return true;
          }
          if (!pan_no?.trim() || !isValidPAN(pan_no)) {
            return true;
          }

          if ((isFutureGeneraliQuote || isIciciSelected) && !pan_card) {
            return true;
          }

          if (!gst_file) {
            return true;
          }

          return false;

        case STEP_CONSTANTS.REVIEW:
          return !isReviewConfirmed;

        default:
          return false;
      }
    },
    [
      currentStep,
      userDetails,
      alternateContactPerson,
      alternateContactPersonDetails,
      workerDetails,
      companyDetails,
      kycDetails,
      projectDetails.panIndiaRiskLocation,
      isReviewConfirmed,
      soleProprietorDetails,
      selectedQuote,
      mopProjectDetails,
      isHideShipmentInfo,
      isMopCholaSelected,
      shouldCollectSoleProprietorAddress
    ]
  );

  // Action creators (simplified)

  // step 2 save and continue
  const handleWorkerSaveAndContinue = async () => {
    setIsLoading(true);

    const body = [
      {
        worker_details_id: workerDetails.worker_details_id,
        occupation_id: workerDetails.workerType?.value || null,
        skills: [
          {
            skillLevel: "Skilled",
            numberOfWorkers: workerDetails.totalEmployees,
            avgMonthlySalary: workerDetails.totalSalary,
          },
          {
            skillLevel: "Semi-skilled",
            numberOfWorkers: 0,
            avgMonthlySalary: 0,
          },
          {
            skillLevel: "Un-skilled",
            numberOfWorkers: 0,
            avgMonthlySalary: 0,
          },
        ],
        risk_location: projectDetails.panIndiaRiskLocation
          ? "Pan India"
          : workerDetails.address,
        state_code: projectDetails.panIndiaRiskLocation
          ? null
          : workerDetails.state?.value,
        state_name: projectDetails.panIndiaRiskLocation
          ? null
          : workerDetails.state?.name,
        city_district_code: projectDetails.panIndiaRiskLocation
          ? null
          : workerDetails.city?.value,
        city_district_name: projectDetails.panIndiaRiskLocation
          ? null
          : workerDetails.city?.name,
        pincode: projectDetails.panIndiaRiskLocation
          ? null
          : workerDetails.pincode?.value,
        ...(isIciciSelected
          ? {
              iciciCovers: workerDetails.iciciCovers,
            }
          : {}),
      },
    ];

    updateMagmaClassificationAnswer(body, quote_uuid).then(async (res) => {
      if (res?.status === 406 || res?.statusCode == 406) {
        setKycFailureVariant("retryable");
        setShowKYCFailure(true);
      } else if (res?.status === 400 || res?.statusCode === 400) {
        setIsLoading(false);
        setKycFailureVariant("serviceUnavailable");
        setShowKYCFailure(true);
      } else {
        setIsLoading(false);
        if (res?.status != 404 || res?.statusCode != 404)
          if (isWorkerDetailsChanged) {
            setIsLoading(true);
            const res = await getWCUpdatePremium(selectedQuote.quote_item_uuid);
            if (res.status === 400 || res.statusCode === 400) {
              setIsWorkerDetailsChanged(true);
              setIsLoading(false);
              return;
            } else {
              const newPremium = await res.json();
              setIsWorkerDetailsChanged(false);
              setIsLoading(false);
              if (newPremium.premium) {
                if (
                  parseInt(newPremium.premium) !=
                  parseInt(selectedQuote.premium)
                ) {
                  toast.success("Your policy premium has been updated!");
                  setSelectedInsurer((prev) => ({
                    ...prev,
                    premium: newPremium.premium,
                  }));
                  setSelectedQuote((prev) => ({
                    ...prev,
                    premium: newPremium.premium,
                  }));
                  syncUpdatedPremium(
                    selectedQuote.quote_item_uuid,
                    newPremium.premium,
                  );
                } else {
                  toast.success(
                    "Worker Details has been updated successfully.",
                  );
                }
              }
            }
          } else {
            moveToNextStep();
          }
      }
    });
  };

  const handleMOPSaveAndContinue = async () => {
    setIsLoading(true);
    const res = await saveMOPProjectDetailsService({
      ...mopProjectDetails.data,
      quote_uuid: quote_uuid,
      toPortCityName: mopProjectDetails.data.toPortCityName?.value || "",
      toPortCountryName: mopProjectDetails.data.toPortCountryName?.value || "",
      fromPortCityName: mopProjectDetails.data.fromPortCityName?.value || "",
      fromPortCountryName:
        mopProjectDetails.data.fromPortCountryName?.value || "",
    });
    setIsLoading(false);
    if (res.id) {
      moveToNextStep();
    }
  };

  // Keep the cached quote list and session copy in sync with the updated
  // premium so the Quote page and later visits don't show the old price.
  const syncUpdatedPremium = (quoteItemUuid, premium) => {
    if (!quoteItemUuid) return;
    setInsurerQuote?.((prev) =>
      Array.isArray(prev)
        ? prev.map((quote) =>
            quote?.quote_item_uuid === quoteItemUuid
              ? { ...quote, premium }
              : quote,
          )
        : prev,
    );
    try {
      const stored = JSON.parse(sessionStorage.getItem("_selected_quote"));
      if (stored?.quote_item_uuid === quoteItemUuid) {
        sessionStorage.setItem(
          "_selected_quote",
          JSON.stringify({ ...stored, premium }),
        );
      }
    } catch {
      // Ignore malformed session data.
    }
  };

  const saveStep4CompanyDetails = async () => {
    const sole_proprietor_details =
      isSoleProprietor && !isSoleHaveGST
        ? {
            salutation: soleProprietorDetails.salutation,
            gender: soleProprietorDetails.gender,
            marital_status: soleProprietorDetails.marital_status,
            occupation: soleProprietorDetails.occupation,
            dob: soleProprietorDetails.dob
              ? dayjs(soleProprietorDetails.dob).format("YYYY/MM/DD")
              : null,
            pan_number: soleProprietorDetails.pan_number,
            sole_proprietor_documents: soleProprietorDetails.document_number
              ? [
                  {
                    document_number: soleProprietorDetails.document_number,
                    document_type: soleProprietorDetails.document_type,
                    document_file_1: soleProprietorDetails.document_file_1,
                    document_file_2: soleProprietorDetails.document_file_2,
                  },
                ]
              : [],
          }
        : {};

    return await saveCompanyDetails({
      address: companyDetails.address.trim(),
      place_of_incorporation: companyDetails.place_of_incorporation.trim(),
      pincode: companyDetails.pincode,
      gst_no: companyDetails.gst_no,
      pan_no: companyDetails.pan_no,
      gst_file: companyDetails.gst_file,
      pan_card: companyDetails.pan_card,
      aadhar_no: companyDetails.aadhar_no,
      aadhar_card: companyDetails.aadhar_card,
      additional_documents: companyDetails.additional_documents,
      payment_screenshots: companyDetails.payment_screenshots,
      client_name_as_per_sibro: companyDetails.client_name_as_per_sibro,
      cin_no: companyDetails.cin_no,
      area_code: companyDetails.area_code,
      company_uuid: currentClient?.company_uuid || company_uuid,
      incorporation_date: companyDetails?.incorporation_date
        ? dayjs(companyDetails?.incorporation_date).format("YYYY/MM/DD")
        : null,
      ckyc_id: null,
      sole_proprietor_details: sole_proprietor_details,
    });
  };

  const updateStep4CompanyDetails = async () => {
    const sole_proprietor_details =
      isSoleProprietor && !isSoleHaveGST
        ? {
            salutation: soleProprietorDetails.salutation,
            gender: soleProprietorDetails.gender,
            marital_status: soleProprietorDetails.marital_status,
            occupation: soleProprietorDetails.occupation,
            dob: soleProprietorDetails.dob
              ? dayjs(soleProprietorDetails.dob).format("YYYY/MM/DD")
              : null,
            pan_number: soleProprietorDetails.pan_number,
            sole_proprietor_documents: soleProprietorDetails.document_number
              ? [
                  {
                    document_number: soleProprietorDetails.document_number,
                    document_type: soleProprietorDetails.document_type,
                    document_file_1: soleProprietorDetails.document_file_1,
                    document_file_2: soleProprietorDetails.document_file_2,
                  },
                ]
              : [],
          }
        : {};

    return await updateCompanyDetails({
      id: companyDetails.id,
      address: companyDetails.address.trim(),
      place_of_incorporation: companyDetails.place_of_incorporation.trim(),
      pincode: companyDetails.pincode,
      gst_no: companyDetails.gst_no,
      pan_no: companyDetails.pan_no,
      gst_file: companyDetails.gst_file,
      pan_card: companyDetails.pan_card,
      aadhar_no: companyDetails.aadhar_no,
      aadhar_card: companyDetails.aadhar_card,
      additional_documents: companyDetails.additional_documents,
      payment_screenshots: companyDetails.payment_screenshots,
      client_name_as_per_sibro: companyDetails.client_name_as_per_sibro,
      cin_no: companyDetails.cin_no,
      area_code: companyDetails.area_code,
      company_uuid: currentClient?.company_uuid || company_uuid,
      incorporation_date: companyDetails?.incorporation_date
        ? dayjs(companyDetails?.incorporation_date).format("YYYY/MM/DD")
        : null,
      ckyc_id: null,
      sole_proprietor_details: sole_proprietor_details,
      quote_uuid: quote_uuid,
    });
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
    if (isIciciSelected && !companyDetails.pan_card) {
      missingFields.push("PAN Card Upload");
    }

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
      // setErrors(true);
      setIsLoading(false);

      // Create error message with all missing fields
      const errorMessage = `Please fill all the required fields: ${missingFields.join(
        ", ",
      )}`;
      toast.error(errorMessage);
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
        // setError(true);
        // setInvalid({ document_number: true });
        toast.error("Please enter a valid 12-digit Aadhar number");
        // setLoading(false);
        return false;
      }
    } else if (document_type === DOCUMENT_TYPE.DRIVING_LICENSE) {
      // validation for document_number with regex
      if (
        !document_number ||
        !/^(([A-Z]{2}[0-9]{2})( )|([A-Z]{2}-[0-9]{2}))((19|20)[0-9][0-9])[0-9]{7}$/.test(
          document_number,
        )
      ) {
        // setError(true);
        // setInvalid({ document_number: true });
        toast.error("Please enter a valid Driving License number");
        // setLoading(false);
        return false;
      }
    } else if (document_type === DOCUMENT_TYPE.PASSPORT) {
      // validation for document_number with regex
      if (
        !document_number ||
        !/[A-Z][1-9]\d\s?\d{4}[1-9]$/.test(document_number)
      ) {
        // setError(true);
        // setInvalid({ document_number: true });
        toast.error("Please enter a valid Passport number");
        // setLoading(false);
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
        // setError(true);
        // setInvalid({ document_number: true });
        toast.error("Please enter a valid Voter ID number");
        // setLoading(false);
        return false;
      }
    }

    if (!isValidPAN(pan_number)) {
      // setError(true);
      // setInvalid({ pan_number: true });
      toast.error("Invalid PAN Number");
      // setLoading(false);
      return false;
    }

    // setError(false);
    // setInvalid({});
    return true;
  };

  // step 3 and 4 save
  const handleCompanySaveDetails = async (e) => {
    setIsLoading(true);
    const {
      address,
      place_of_incorporation,
      pincode,
      gst_no,
      pan_no,
      area_code,
    } = companyDetails;

    if (isSoleProprietor && !isSoleHaveGST) {
      if (isMopCholaSelected && !area_code) {
        toast.error("Please select an Area Code");
        setIsLoading(false);
        return;
      }
      
      if (shouldCollectSoleProprietorAddress) {
        if (!address || !pincode) {
          setIsLoading(false);
          return;
        }

        if (pincode.length !== 6) {
          toast.error("Please enter a valid 6-digit Pin Code");
          setIsLoading(false);
          return;
        }
      }
      // if (!validationSoleProprietor()) {
      //   setIsLoading(false);
      //   return;
      // }
    } else {
      if (!address || !place_of_incorporation || !gst_no || !pincode) {
        // setError(true);
        setIsLoading(false);
        return;
      }

      if (pincode.length !== 6) {
        // setInvalid({ pincode: true });
        toast.error("Please enter a valid 6-digit Pin Code");
        setIsLoading(false);
        return;
      }

      // Additional validation for Cholamandalam insurer
      if (
        selectedQuote?.insurer?.leadSchemaName ===
          Cholamandalam_MS_General_Insurance_Quote &&
        !area_code
      ) {
        toast.error("Please select an Area Code");
        setIsLoading(false);
        return;
      }

      if (!isValidGST(gst_no)) {
        // setInvalid({ gst_no: true });
        toast.error("Invalid GSTIN");
        setIsLoading(false);
        return;
      }

      if (!(isSoleProprietor && !isSoleHaveGST) && !isValidPAN(pan_no)) {
        // setInvalid({ pan_no: true });
        toast.error("Invalid PAN Number");
        setIsLoading(false);
        return;
      }
    }

    if (companyDetails?.id) {
      await updateStep4CompanyDetails();
    } else await saveStep4CompanyDetails();
    setIsLoading(false);
  };

  const [orderSummaryData, setOrderSummaryData] = useState({});
  const [showAlertPolicy, setShowAlertPolicy] = useState(false);
  const [showInsurerLoader, setShowInsurerLoader] = useState(false);
  const [showHdfcKycOtpModal, setShowHdfcKycOtpModal] = useState(false);
  const [hdfcKycOtpDetails, setHdfcKycOtpDetails] = useState(null);
  const [hdfcKycOtpLoading, setHdfcKycOtpLoading] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.sessionStorage) return;

    const storedOrderSummaryData = sessionStorage.getItem("_orderSummaryData");
    if (!storedOrderSummaryData || storedOrderSummaryData === "undefined") {
      return;
    }

    try {
      setOrderSummaryData(JSON.parse(storedOrderSummaryData));
    } catch (error) {
      sessionStorage.removeItem("_orderSummaryData");
    }
  }, []);

  const handleCloseAlertPolicy = () => {
    setShowAlertPolicy(false);
    const params = new URLSearchParams();
    if (quote_uuid) params.set("quote_uuid", quote_uuid);
    if (company_uuid) params.set("company_uuid", company_uuid);
    if (userUuid) params.set("user_uuid", userUuid);
    router.push(`/quotes?${params.toString()}`);
  };

  const handleStepReviewSave = async () => {
    setIsLoading(true);

    if (
      Future_Generali_India_Insurance_Quote ===
      selectedQuote?.insurer?.leadSchemaName
    ) {
      const res = await initiateFuturePayment({
        quote_item_uuid: selectedQuote.quote_item_uuid,
      });
      if (res && res?.transaction_id) {
        const normalizedOrderSummaryData =
          normalizeFutureGeneraliOrderSummary(res);
        setOrderSummaryData(normalizedOrderSummaryData);
        sessionStorage.setItem(
          "_orderSummaryData",
          JSON.stringify(normalizedOrderSummaryData),
        );
        setIsLoading(false);
        moveToNextStep();
      } else {
        setIsLoading(false);
      }
    } else {
      setShowInsurerLoader(true);
      const res = await initiateInsurerPayment({
        quote_item_uuid: selectedQuote.quote_item_uuid,
      });
      setIsLoading(false);
      setShowInsurerLoader(false);

      const isHdfcQuote = [
        selectedQuote?.insurer?.leadSchemaName,
        selectedQuote?.insurer?.fullName,
        selectedQuote?.insurer?.name,
      ]
        .filter(Boolean)
        .some((value) => value.toString().toLowerCase().includes("hdfc"));

      const hdfcKycStatus = (res?.kyc_status || "").toString().toLowerCase();
      const hdfcKycVerification = res?.iskycVerified;
      const shouldRedirectHdfcKycToThankYou =
        isHdfcQuote &&
        !res?.otp_required &&
        !res?.requestId &&
        !res?.redirect_link &&
        (["pending", "failed", "rejected"].includes(hdfcKycStatus) ||
          hdfcKycVerification === 0 ||
          hdfcKycVerification === "0" ||
          hdfcKycVerification === false);

      if (isHdfcQuote && res?.redirect_link) {
        sessionStorage.setItem("_orderSummaryData", JSON.stringify(res));
        setOrderSummaryData(res);
        window.location.href = res.redirect_link;
        return;
      } else if (shouldRedirectHdfcKycToThankYou) {
        router.push("/thank-you");
        return;
      } else if (
        isHdfcQuote &&
        (res?.status === 406 || res?.statusCode === 406) &&
        res?.message === "KYC validation failed. Please review the details below."
      ) {
        router.push("/thank-you");
        return;
      } else if (res?.status === 406 || res?.statusCode === 406) {
        setKycFailureVariant("retryable");
        setShowKYCFailure(true);
        return;
      } else if (res?.statusCode === 400) {
        setKycFailureVariant("serviceUnavailable");
        setShowKYCFailure(true);
        return;
      } else if (!res || res?.statusCode >= 400 || res?.status >= 400) {
        return;
      } else if (isSoleProprietor && res?.otp_required) {
        const otpDetails = {
          ...res,
          requestId: res?.requestId,
          otp_message: res?.otp_message,
        };
        setHdfcKycOtpDetails(otpDetails);
        setOrderSummaryData(otpDetails);
        sessionStorage.setItem("_hdfcKycOtpDetails", JSON.stringify(otpDetails));
        setShowHdfcKycOtpModal(true);
        return;
      } else {
        sessionStorage.setItem("_orderSummaryData", JSON.stringify(res));
        setOrderSummaryData(res);
        moveToNextStep();
        //   router.push(`/quotes/order-summary-v2?quote_uuid=${quote_uuid}`);
      }
    }
  };

  const handleHdfcKycOtpVerify = async (otp) => {
    if (!otp || otp.length !== 6) {
      toast.error("Please enter a valid 6-digit OTP");
      return false;
    }

    if (!hdfcKycOtpDetails?.requestId) {
      toast.error("HDFC KYC request ID is missing");
      return false;
    }

    setHdfcKycOtpLoading(true);
    const payload = {
      quote_item_uuid: selectedQuote?.quote_item_uuid,
      pan: soleProprietorDetails?.pan_number || companyDetails?.pan_no,
      txn_id:
        hdfcKycOtpDetails?.transaction_id ||
        hdfcKycOtpDetails?.txn_id ||
        orderSummaryData?.transaction_id,
      mobile: alternateContactPerson
        ? alternateContactPersonDetails?.buyer_mobile
        : userDetails?.mobile,
      requestId: hdfcKycOtpDetails?.requestId,
      otp,
    };

    let res;
    try {
      res = await verifyHdfcCersaiKycOtp(payload);
    } catch (error) {
      setHdfcKycOtpLoading(false);
      toast.error("HDFC KYC OTP verification failed");
      return false;
    }
    setHdfcKycOtpLoading(false);

    if (res?.success) {
      const updatedOrderSummary = {
        ...orderSummaryData,
        ...hdfcKycOtpDetails,
        ...res,
        otp_required: false,
      };
      setOrderSummaryData(updatedOrderSummary);
      sessionStorage.setItem(
        "_orderSummaryData",
        JSON.stringify(updatedOrderSummary),
      );
      sessionStorage.removeItem("_hdfcKycOtpDetails");
      setHdfcKycOtpDetails(null);
      setShowHdfcKycOtpModal(false);
      toast.success("KYC verified successfully");
      moveToNextStep();
      return true;
    }

    toast.error(res?.message || "HDFC KYC OTP verification failed");
    return false;
  };

  const handleInitiatePayment = async (e) => {
    setIsLoading(true);
    setShowInsurerLoader(true);
    if (
      Future_Generali_India_Insurance_Quote ===
      selectedQuote?.insurer?.leadSchemaName
    ) {
      if (orderSummaryData?.payment_bypass) {
        router.push(`/payment-status?transaction_id=${transaction_id}`);
      } else {
        const form = document.getElementById("fggeneral_from");
        if (form) {
          trimFutureGeneraliPaymentForm(form);
          form.submit();
          setIsLoading(false);
        } else {
          setIsLoading(false);
        }
      }
    } else if (
      Magma_HDI_General_Insurance_Quote ===
      selectedQuote?.insurer?.leadSchemaName
    ) {
      const res = await initiateMagmaPayment({
        quote_item_uuid: selectedQuote.quote_item_uuid,
        customerId: orderSummaryData.customerId,
      });
      setIsLoading(false);
      setShowInsurerLoader(false);
      if (res && res.paymentUrl) {
        window.location.href = res.paymentUrl;
      }
    } else if (
      Go_Digit_General_Insurance_Quote ===
      selectedQuote?.insurer?.leadSchemaName
    ) {
      const res = await initiateMagmaPayment({
        quote_item_uuid: selectedQuote.quote_item_uuid,
      });
      setIsLoading(false);
      setShowInsurerLoader(false);
      if (res && res.paymentUrl) {
        window.location.href = res.paymentUrl;
      }
    } else if (isIciciSelected) {
      const res = await initiateIciciPayment({
        quote_item_uuid: selectedQuote.quote_item_uuid,
      });
      setIsLoading(false);
      setShowInsurerLoader(false);
      const paymentUrl = res?.paymentUrl || res?.payment_url;
      if (paymentUrl) {
        window.location.href = paymentUrl;
        return;
      }
      setShowAlertPolicy(true);
    } else if (isHdfcErgoSelected) {
      const res = await initiateHdfcPayment({
        quote_item_uuid: selectedQuote.quote_item_uuid,
        kyc_id: orderSummaryData?.kyc_id,
      });
      setIsLoading(false);
      setShowInsurerLoader(false);
      const paymentUrl = res?.paymentUrl || res?.payment_url;
      if (paymentUrl) {
        window.location.href = paymentUrl;
        return;
      }
      setShowAlertPolicy(true);
    } else {
      const res = await initiateCholaPayment({
        quote_item_uuid: selectedQuote.quote_item_uuid,
        transaction_id: orderSummaryData.transaction_id,
      });
      if (res) {
        if (String(res.gateway || "").toUpperCase() === "FREECHARGE") {
          cholaFreeChargePayment({
            clientId: res.clientId,
            encData: res.encData,
            checkoutUrl: res.checkoutUrl,
          });
        } else {
          cholaPayment({
            order_id: res.order_id,
            txn_token: res.txn_token,
            mid: res.mid,
            amount: res.amount,
            paytm_payment_url: res.paytm_payment_url,
            // amount: res.total_premium,
          });
        }
      } else {
        setIsLoading(false);
        setShowInsurerLoader(false);
      }
    }
  };

  const cholaFreeChargePayment = ({ clientId, encData, checkoutUrl }) => {
    if (!clientId || !encData || !checkoutUrl) {
      toast.error("FreeCharge payment details are missing. Please try again.");
      setIsLoading(false);
      setShowInsurerLoader(false);
      return;
    }

    const form = document.createElement("form");
    form.method = "POST";
    form.action = checkoutUrl;
    form.style.display = "none";

    Object.entries({ clientId, encData }).forEach(([name, value]) => {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = name;
      input.value = value;
      form.appendChild(input);
    });

    document.body.appendChild(form);
    form.submit();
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
              setIsLoading(false);
              setShowInsurerLoader(false);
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

  const [isWorkerDetailsChanged, setIsWorkerDetailsChanged] = useState(false);

  const updateWorkerDetails = (data) => {
    setWorkerDetails((prev) => ({ ...prev, ...data }));
  };

  const updateProjectDetails = (data) => {
    setProjectDetails((prev) => ({ ...prev, ...data }));
  };

  const updateKycDetails = (data) => {
    setKycDetails((prev) => ({ ...prev, ...data }));
  };

  const clearValidationErrors = () => {
    setValidationErrors({});
  };

  const resetFlow = () => {
    setCurrentStep(STEP_CONSTANTS.PRIMARY_DETAILS);
    setWorkerDetails({
      worker_details_id: "",
      totalEmployees: "",
      totalSalary: "",
      occupancy: "",
      occupancy_id: "",
      workerType: {},
      address: "",
      state: {},
      city: {},
      pincode: "",
      iciciCovers: {
        cashlessFacility: false,
        occupationalDiseaseCover: false,
        subContractorCoverage: false,
        compressedAirDiseaseExtensionCover: false,
        terrorismCover: false,
      },
    });
    setProjectDetails({
      panIndiaRiskLocation: true,
      workerTypeList: [],
      stateList: [],
      cityList: [],
      pincodeList: [],
      invalid: {},
      error: false,
    });

    // Reset company details states
    setIsSoleProprietor(false);
    setSoleProprietorDetails({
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
    setCompanyDetails({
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
    setFileName({});
    setCompanyInvalid({});
    setCompanyError(false);
    setFileUploadLoading(false);

    setKycDetails({
      invalid: {},
      error: false,
    });
    setValidationErrors({});
    setIsLoading(false);
    setIsLoading(false);
    setShowHdfcKycOtpModal(false);
    setHdfcKycOtpDetails(null);
    setHdfcKycOtpLoading(false);

    // Reset user details
    setUserDetails({
      user_name: currentClient?.name,
      company_uuid: currentClient?.company_uuid || company_uuid,
      company_name: currentClient?.companyName,
      mobile: currentClient?.mobile,
      email: currentClient?.email,
    });

    setAlternateContactPerson(false);
    setAlternateContactPersonDetails({
      buyer_name: "",
      buyer_email: "",
      buyer_mobile: "",
    });
  };

  // Project details actions
  const setPanIndiaRiskLocation = (data) => {
    setProjectDetails((prev) => ({ ...prev, panIndiaRiskLocation: data }));
  };

  const setWorkerTypeList = (data) => {
    setProjectDetails((prev) => ({ ...prev, workerTypeList: data }));
  };

  const setStateList = (data) => {
    setProjectDetails((prev) => ({ ...prev, stateList: data }));
  };

  const setCityList = (data) => {
    setProjectDetails((prev) => ({ ...prev, cityList: data }));
  };

  const setPincodeList = (data) => {
    setProjectDetails((prev) => ({ ...prev, pincodeList: data }));
  };

  const setProjectInvalid = (data) => {
    setProjectDetails((prev) => ({ ...prev, invalid: data }));
  };

  const setProjectError = (data) => {
    setProjectDetails((prev) => ({ ...prev, error: data }));
  };

  const handleFileUpload = async (files, fileType) => {
    // gst_file
    if (files?.length) {
      const file = files[0];
      setFileName((prev) => ({ ...prev, [fileType]: file.name }));
      const formData = new FormData();
      formData.append("file", file);
      if (fileType === "gst_file") formData.append("fileType", "gst");
      formData.append(
        "company_uuid",
        currentClient.company_uuid || company_uuid,
      );
      setIsLoading(true);
      const res =
        fileType === "gst_file"
          ? await fileUploadCompanyDocumentsAndOCR(formData)
          : await fileUploadCompanyDocuments(formData);
      if (res) {
        setIsLoading(false);
        if (
          isSoleProprietor &&
          !isSoleHaveGST &&
          fileType === "pan_card"
        ) {
          setCompanyDetails((prev) => ({
            ...prev,
            pan_card: res.imageUrl,
          }));
          toast.success(res.message || "Uploaded!");
        } else if (
          isSoleProprietor &&
          !isSoleHaveGST &&
          fileType !== "pan_card"
        ) {
          setSoleProprietorDetails({
            ...soleProprietorDetails,
            [fileType]: res.imageUrl,
          });
        } else {
          if (res && res.success) {
            const gstNumber = res.documentNumber || "";
            const panNumber = res.pan || "";

            toast.success(res.message);
            setCompanyDetails({
              ...companyDetails,
              [fileType]: res.imageUrl,
              gst_no: gstNumber,
              pan_no: panNumber,
            });
            setCompanyInvalid({
              ...companyInvalid,
              gst_no: !gstNumber?.trim() || !isValidGST(gstNumber),
              pan_no: !panNumber?.trim() || !isValidPAN(panNumber),
            });
          } else if (res.success == false) {
            toast.info(res.message);
            setCompanyDetails((prev) => ({
              ...prev,
              [fileType]: res.imageUrl,
            }));
            setCompanyInvalid({
              ...companyInvalid,
              gst_no:
                !companyDetails.gst_no?.trim() ||
                !isValidGST(companyDetails.gst_no),
              pan_no:
                !companyDetails.pan_no?.trim() ||
                !isValidPAN(companyDetails.pan_no),
            });
          } else {
            setCompanyDetails((prev) => ({
              ...prev,
              [fileType]: res.imageUrl,
            }));
            toast.success(res.message || "Uploaded!");
          }
        }
      } else {
        setIsLoading(false);
        toast.error("Failed!");
      }
    }
  };

  const removeFile = (fileType) => {
    if (
      isSoleProprietor &&
      !isSoleHaveGST &&
      fileType !== "pan_card"
    ) {
      setSoleProprietorDetails({ ...soleProprietorDetails, [fileType]: null });
    } else {
      setCompanyDetails((prev) => ({ ...prev, [fileType]: null }));
    }
    setFileName((prev) => ({ ...prev, [fileType]: null }));
  };

  // KYC details actions
  const setKycInvalid = (data) => {
    setKycDetails((prev) => ({ ...prev, invalid: data }));
  };

  const setKycError = (data) => {
    setKycDetails((prev) => ({ ...prev, error: data }));
  };

  // Validation functions
  const validateStep = (step) => {
    return true; // todo: implement
    const errors = {};

    switch (step) {
      case STEP_CONSTANTS.PRIMARY_DETAILS: // Primary Policy
        // Validate user details
        if (alternateContactPerson) {
          const { buyer_name, buyer_email, buyer_mobile } =
            alternateContactPersonDetails;
          if (!buyer_name?.trim()) {
            errors.buyer_name = "Name is required";
          }
          if (!buyer_email?.trim()) {
            errors.buyer_email = "Email is required";
          } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyer_email)) {
            errors.buyer_email = "Invalid email format";
          }
          if (!buyer_mobile?.trim()) {
            errors.buyer_mobile = "Mobile number is required";
          } else if (
            buyer_mobile.length !== 10 ||
            !/^\d{10}$/.test(buyer_mobile)
          ) {
            errors.buyer_mobile = "Mobile number must be 10 digits";
          }
        } else {
          const { user_name, company_name } = userDetails;
          if (!user_name?.trim()) {
            errors.user_name = "Name is required";
          } else if (user_name.length < 3) {
            errors.user_name = "Name must be at least 3 characters";
          }
          if (!company_name?.trim()) {
            errors.company_name = "Business name is required";
          }
        }
        break;

      case STEP_CONSTANTS.PROJECT_DETAILS: // Project Details
        const { totalEmployees, totalSalary } = workerDetails;
        const { panIndiaRiskLocation } = projectDetails;

        if (!totalEmployees) {
          errors.totalEmployees = "Total employees is required";
        } else if (!isNumeric(totalEmployees)) {
          errors.totalEmployees = "Total employees must be a number";
        }
        if (!totalSalary) {
          errors.totalSalary = "Total salary is required";
        } else if (!isNumeric(totalSalary)) {
          errors.totalSalary = "Total salary must be a number";
        }

        if (isIciciSelected && !workerDetails.workerType?.value) {
          errors.workerType = "Nature of work is required";
        }

        // If panIndiaRiskLocation is false, validate risk address fields
        if (!panIndiaRiskLocation) {
          const { address, state, city, pincode } = workerDetails;
          if (!address?.trim()) {
            errors.address = "Risk location address is required";
          }
          if (!state?.value) {
            errors.state = "State is required";
          }
          if (!city?.value) {
            errors.city = "City is required";
          }
          if (!pincode?.value) {
            errors.pincode = "Pincode is required";
          } else if (pincode.value.length !== 6) {
            errors.pincode = "Pincode must be 6 digits";
          }
        }
        break;

      case STEP_CONSTANTS.COMPANY_DETAILS: // Company Details
        const { isSoleProprietor, companyDetails: companyDetailsObj } =
          companyDetails;
        const {
          address,
          place_of_incorporation,
          pincode,
          gst_no,
          pan_no,
          area_code,
        } = companyDetailsObj;

        // For companies (not sole proprietors), validate all required fields
        if (!isSoleProprietor) {
          if (!address?.trim()) {
            errors.address = "Address is required";
          }
          if (!place_of_incorporation?.trim()) {
            errors.place_of_incorporation =
              "Place of incorporation is required";
          }
          if (!pincode?.trim()) {
            errors.pincode = "Pincode is required";
          } else if (!isValidPincode(pincode)) {
            errors.pincode = "Pincode must be 6 digits";
          }

          // Additional validation for Cholamandalam insurer
          if (
            selectedQuote?.insurer?.leadSchemaName ===
              Cholamandalam_MS_General_Insurance_Quote &&
            !area_code
          ) {
            errors.area_code = "Area code is required";
          }

          if (!gst_no?.trim()) {
            errors.gst_no = "GST number is required";
          } else if (!isValidGST(gst_no)) {
            errors.gst_no = "GST number format is invalid";
          }
          if (!pan_no?.trim()) {
            errors.pan_no = "PAN number is required";
          } else if (!isValidPAN(pan_no)) {
            errors.pan_no = "PAN number format is invalid";
          }
        }
        break;

      case STEP_CONSTANTS.KYC_DETAILS: // KYC Details
        // Add KYC validation logic here if needed
        break;

      default:
        break;
    }

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return false;
    } else {
      clearValidationErrors();
      return true;
    }
  };

  const moveToNextStep = async () => {
    // Move to next step
    setIsLoading(false);

    if (showRetryKYCModal) {
      if (retryKYCStep === STEP_CONSTANTS.PRIMARY_DETAILS) {
        setRetryKYCStep(STEP_CONSTANTS.KYC_DETAILS);
        return;
      }
    }

    const currentIndex = stepsConfig.findIndex(
      (step) => step.key === currentStep,
    );
    if (currentIndex < stepsConfig.length - 1) {
      setStep(stepsConfig[currentIndex + 1].key);
    }
  };

  const completeRetryKYC = async () => {
    if (retryKYCStep === STEP_CONSTANTS.KYC_DETAILS) {
      setShowRetryKYCModal(false);
      await handleCompanySaveDetails();
      await handleStepReviewSave();
    } else if (retryKYCStep === STEP_CONSTANTS.PRIMARY_DETAILS) {
      alternateContactPerson
        ? await handleSaveAlternateContact()
        : await handleContinue();
    }
  };

  // Navigation functions
  const goToNextStep = async () => {
    if (validateStep(currentStep)) {
      if (currentStep === STEP_CONSTANTS.PRIMARY_DETAILS) {
        alternateContactPerson
          ? await handleSaveAlternateContact()
          : await handleContinue();
      } else if (currentStep === STEP_CONSTANTS.PROJECT_DETAILS) {
        await handleWorkerSaveAndContinue();
      } else if (currentStep === STEP_CONSTANTS.MOP_PROJECT_DETAILS) {
        await handleMOPSaveAndContinue();
      } else if (currentStep === STEP_CONSTANTS.COMPANY_DETAILS) {
        await handleCompanySaveDetails();
        moveToNextStep();
      } else if (currentStep === STEP_CONSTANTS.KYC_DETAILS) {
        await handleCompanySaveDetails();

        // if (isSoleProprietor && !showSoleProprietorGSTModal) {
        //   setShowSoleProprietorGSTModal(true);
        //   return true;
        // } else {
        //   setShowSoleProprietorGSTModal(false);
        // }

        await handleStepReviewSave();
      } else if (currentStep === STEP_CONSTANTS.REVIEW) {
        await handleInitiatePayment();
      }

      return true;
    }
    return false;
  };

  const updateStep = async (reviewEdit) => {
    if (reviewEdit === STEP_CONSTANTS.PRIMARY_DETAILS) {
      alternateContactPerson
        ? await handleSaveAlternateContact()
        : await handleContinue();
      return true;
    } else if (reviewEdit === STEP_CONSTANTS.PROJECT_DETAILS) {
      await handleWorkerSaveAndContinue();
      return true;
    } else if (reviewEdit === STEP_CONSTANTS.MOP_PROJECT_DETAILS) {
      await handleMOPSaveAndContinue();
      return true;
    } else if (reviewEdit === STEP_CONSTANTS.COMPANY_DETAILS) {
      await handleCompanySaveDetails();
      return true;
    } else if (reviewEdit === STEP_CONSTANTS.KYC_DETAILS) {
      await handleCompanySaveDetails();
      await handleStepReviewSave();
      return true;
    }
    return true;
  };

  const goToPreviousStep = () => {
    const currentIndex = stepsConfig.findIndex(
      (step) => step.key === currentStep,
    );
    if (currentIndex > 0) {
      setStep(stepsConfig[currentIndex - 1].key);
      clearValidationErrors();
    }
  };

  // Get data for current step
  const getCurrentStepData = () => {
    switch (currentStep) {
      case STEP_CONSTANTS.PRIMARY_DETAILS:
        return {
          userDetails,
          alternateContactPerson,
          alternateContactPersonDetails,
        };
      case STEP_CONSTANTS.PROJECT_DETAILS:
        return { ...projectDetails, workerDetails };
      case STEP_CONSTANTS.MOP_PROJECT_DETAILS:
        return mopProjectDetails;
      case STEP_CONSTANTS.COMPANY_DETAILS:
        // Return the new separated company details structure
        return {
          isSoleProprietor,
          soleProprietorDetails,
          companyDetails,
          fileName,
          invalid: companyInvalid,
          error: companyError,
          fileUploadLoading,
        };
      case STEP_CONSTANTS.KYC_DETAILS:
        return kycDetails;
      case STEP_CONSTANTS.REVIEW:
        return {
          primaryPolicy,
          projectDetails: { ...projectDetails, workerDetails },
          companyDetails: {
            isSoleProprietor,
            soleProprietorDetails,
            companyDetails,
            fileName,
            invalid: companyInvalid,
            error: companyError,
            fileUploadLoading,
          },
          kycDetails,
        };
      default:
        return {};
    }
  };

  const value = {
    quote_uuid,
    userDetails,
    alternateContactPerson,
    alternateContactPersonDetails,
    errors,
    handleStep1Change,
    stepsConfig,
    isContinueDisabled,
    STEP_CONSTANTS,
    orderSummaryData,
    handleFileUpload,
    removeFile,
    showAlertPolicy,
    handleCloseAlertPolicy,
    showInsurerLoader,
    showHdfcKycOtpModal,
    setShowHdfcKycOtpModal,
    hdfcKycOtpDetails,
    hdfcKycOtpLoading,
    handleHdfcKycOtpVerify,
    isSoleProprietor,
    soleProprietorDetails,
    // State
    currentStep,
    projectDetails: { ...projectDetails, workerDetails },
    mopProjectDetails,
    companyDetails,
    kycDetails,
    validationErrors,
    isLoading,
    fileName,
    setFileName,
    companyInvalid,
    companyError,
    fileUploadLoading,
    isWorkerDetailsChanged,
    setIsWorkerDetailsChanged,
    updateStep,
    isContinueDisabledEdit,
    refreshReviewDetails,
    // Actions
    setStep,
    updateProjectDetails,
    updateKycDetails,
    setValidationErrors,
    clearValidationErrors,
    resetFlow,
    setIsLoading,

    // Worker details actions
    updateWorkerDetails,

    // Project details actions
    setPanIndiaRiskLocation,
    setWorkerTypeList,
    setStateList,
    setCityList,
    setPincodeList,
    setProjectInvalid,
    setProjectError,

    // Marine project details actions
    setMopProjectDetails,
    updateMopWorkerDetails,
    setMopProjectInvalid,
    setMopProjectError,

    // Company details actions
    setIsSoleProprietor,
    setSoleProprietorDetails,
    isSoleHaveGST,
    setIsSoleHaveGST,
    setCompanyInvalid,
    setCompanyError,
    setFileUploadLoading,
    setCompanyDetails,

    isHideShipmentInfo,
    setIsHideShipmentInfo,

    // KYC details actions
    setKycInvalid,
    setKycError,

    // Functions
    validateStep,
    goToNextStep,
    goToPreviousStep,
    getCurrentStepData,

    isReviewConfirmed,
    setIsReviewConfirmed,
    showSoleProprietorGSTModal,
    setShowSoleProprietorGSTModal,
    hasSoleProprietorGSTIN,
    setHasSoleProprietorGSTIN,

    setAlternateContactPerson,
    setAlternateContactPersonDetails,

    showKYCFailure,
    setShowKYCFailure,
    kycFailureVariant,
    setKycFailureVariant,
    showRetryKYCModal,
    setShowRetryKYCModal,
    retryKYCStep,
    setRetryKYCStep,

    // Function to handle retry KYC flow
    handleRetryKYC,
    closeRetryKYCModal,
    completeRetryKYC,
  };

  return (
    <PurchaseFlowContext.Provider value={value}>
      {children}
    </PurchaseFlowContext.Provider>
  );
};
