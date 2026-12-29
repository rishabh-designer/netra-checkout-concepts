import React, { useContext, useEffect, useState } from "react";
import { Form, Row, Col } from "react-bootstrap";
import "react-select-search/style.css";
import { toast } from "react-toastify";

import StepsContainer from "@/component/v3/PaymentElements/StepsCard/StepsContainer";
import FormTipsBadge from "@/component/v4/FormElements/FormTipsBadge";
import form from "@/assets/css/form.module.css";
import FloatInput from "@/component/v3/FormElements/FloatInput";
import {
  Cholamandalam_MS_General_Insurance_Quote,
  Magma_HDI_General_Insurance_Quote,
  isIciciLombardQuote,
} from "@/utils";
import StateContext from "@/StateContext";
import L1QuestionContext from "@/ContextAPI/L1Question";
import { getWCOccupation } from "@/services/cholaAPI";
import { getStateList } from "@/services/wcService";
import {
  DEFAULT_ICICI_COVERS,
  ICICI_COVER_OPTIONS,
  loadCities,
  loadPincodes,
} from "./workerLists";

// Import the PurchaseFlowContext
import { usePurchaseFlow } from "@/ContextAPI/PurchaseFlowContext";
import SelectDropdown from "../v4/FormElements/SelectDropdown";
import { getWorkerRiskDetailsAnswer } from "@/services/tpService";
import SwitchFilterButton from "@/component/v4/FormElements/Filters/SwitchFilterButton";

export default function WorkerDetails({ isReview }) {
  const { currentClient: contextClient, selectedQuote } =
    useContext(StateContext);
  const { L1Answer, getL1AnswerAPI } = useContext(L1QuestionContext);
  const isIciciSelected = isIciciLombardQuote(selectedQuote);
  const medicalExtensionAnswer = L1Answer.find(
    (item) => item.question?.leadSchemaName === "mx_medex_opted"
  );
  let medicalExtensionValue = medicalExtensionAnswer?.answerText;
  try {
    medicalExtensionValue = JSON.parse(medicalExtensionValue);
  } catch {
    // Use the raw answer when it is not JSON encoded.
  }
  const isMedicalExtensionDisabled =
    String(medicalExtensionValue || "")
      .trim()
      .toLowerCase() === "no";
  const isCholaSelected =
    Cholamandalam_MS_General_Insurance_Quote ===
    selectedQuote?.insurer?.leadSchemaName;
  const requiresSpecificRiskLocation =
    Magma_HDI_General_Insurance_Quote ===
    selectedQuote?.insurer?.leadSchemaName;

  // Use the PurchaseFlowContext
  const {
    projectDetails,
    updateWorkerDetails,
    setPanIndiaRiskLocation,
    setWorkerTypeList,
    setStateList,
    setCityList,
    setPincodeList,
    setIsWorkerDetailsChanged,
    isWorkerDetailsChanged,
    quote_uuid,
  } = usePurchaseFlow();

  // Use state from context
  const {
    workerDetails,
    panIndiaRiskLocation,
    workerTypeList,
    stateList,
    cityList,
    pincodeList,
    invalid,
    error,
  } = projectDetails;

  useEffect(() => {
    getWCOccupationAPI();
    getStateListAPI();
    getRiskLocation();
  }, [
    L1Answer.length,
    contextClient?.company_uuid,
    isIciciSelected,
    requiresSpecificRiskLocation,
  ]);

  const getRiskLocation = async () => {
    if (requiresSpecificRiskLocation) {
      setPanIndiaRiskLocation(false);
    } else {
      setPanIndiaRiskLocation(true);
    }
    const res = await getWorkerRiskDetailsAnswer(quote_uuid);
    if (res.id) {
      const savedRiskLocation = String(res.risk_location || "")
        .trim()
        .toLowerCase();
      if (!requiresSpecificRiskLocation) {
        setPanIndiaRiskLocation(
          !savedRiskLocation || savedRiskLocation === "pan india",
        );
      }
      const skilledDetails = res.skillDetails.filter(
        (item) => item.skill_level === "Skilled" && item.enabled
      )[0];

      if (parseInt(res.state_code))
        await getCityListAPI(parseInt(res.state_code));
      if (parseInt(res.city_district_code))
        await getPinCodeListAPI(parseInt(res.city_district_code));

      updateWorkerDetails({
        worker_details_id: res.id,
        occupancy_id: res.occupancy_id,
        occupancy: res.occupancy_answer_text,
        totalEmployees: skilledDetails.number_of_workers,
        totalSalary: skilledDetails.avg_monthly_salary,
        workerType: {
          value: res.occupation_id,
          name: res.occupation_answer_text,
        },
        address:
          savedRiskLocation === "pan india" ? "" : res.risk_location || "",
        state: res.state_code
          ? {
              name: res.state_name,
              value: parseInt(res.state_code),
            }
          : {},
        city: res.city_district_code
          ? {
              name: res.city_district_name,
              value: parseInt(res.city_district_code),
            }
          : {},
        pincode: res.pincode
          ? {
              value: parseInt(res.pincode),
            }
          : {},
        iciciCovers: {
          ...DEFAULT_ICICI_COVERS,
          ...(res.icici_wc_covers || {}),
        },
      });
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

  const getCityListAPI = async (stateCode) => {
    setCityList(await loadCities(stateCode));
  };

  const getPinCodeListAPI = async (cityCode) => {
    setPincodeList(await loadPincodes(cityCode));
  };

  const [workerDetailsHistory, setWorkerDetailsHistory] =
    useState(workerDetails);

  useEffect(() => {
    if (!isWorkerDetailsChanged) {
      setWorkerDetailsHistory(workerDetails);
    }
  }, [isWorkerDetailsChanged]);

  // Handle input changes for worker details
  const handleWorkerDetailChange = (field, value) => {
    console.log(field, value);
    if (field === "totalEmployees" || field === "totalSalary")
      setIsWorkerDetailsChanged(true);
    updateWorkerDetails({ [field]: value });
  };

  const handlePanIndiaChange = (isPanIndia) => {
    setPanIndiaRiskLocation(isPanIndia);
    setIsWorkerDetailsChanged(true);
  };

  const handleIciciCoverChange = (field, value) => {
    updateWorkerDetails({
      iciciCovers: {
        ...DEFAULT_ICICI_COVERS,
        ...(workerDetails.iciciCovers || {}),
        [field]: value,
      },
    });
    setIsWorkerDetailsChanged(true);
  };

  return (
    <>
      {/* Employee Details Section */}
      <StepsContainer
        title="Worker Details"
        type="Type of Business"
        description={workerDetails.occupancy}
        isReview={isReview}
      >
        <FormTipsBadge text="Please enter the correct details. These details will affect your policy premium." />
        <Form onSubmit={(e) => e.preventDefault()}>
          <Row className="g-4">
            <Col md={6} lg={12} xl={6}>
              <FloatInput
                name="totalEmployees"
                label="Number of Workers"
                type="number"
                value={workerDetails.totalEmployees || ""}
                onChange={(e) => {
                  let value = e.target.value;

                  // Remove leading zeros
                  value = value.replace(/^0+/, "");

                  handleWorkerDetailChange("totalEmployees", value);
                }}
                isInvalid={
                  invalid.totalEmployees ||
                  (error && !workerDetails.totalEmployees)
                }
                required={true}
                errors={
                  invalid.totalEmployees &&
                  "Please enter total number of employees"
                }
                onKeyDown={(e) => {
                  if (["e", "E", "+", "-", "."].includes(e.key)) {
                    e.preventDefault();
                  }
                }}
                customClass="m-0"
              />
            </Col>
            <Col md={6} lg={12} xl={6}>
              <FloatInput
                name="totalSalary"
                label="Monthly Salary of Workers"
                type="number"
                value={workerDetails.totalSalary || ""}
                onChange={(e) =>
                  handleWorkerDetailChange("totalSalary", e.target.value)
                }
                prefix="₹"
                required={true}
                showNumberInWords={true}
                isInvalid={
                  invalid.totalSalary ||
                  (error && !workerDetails.totalSalary) ||
                  (workerDetails.totalSalary &&
                    parseInt(workerDetails.totalSalary) < 5000)
                }
                errors={
                  invalid.totalSalary
                    ? "Please enter total salary"
                    : workerDetails.totalSalary &&
                      parseInt(workerDetails.totalSalary) < 5000
                    ? "Average salary per worker can't be less than 5,000"
                    : null
                }
                onKeyDown={(e) => {
                  if (["e", "E", "+", "-"].includes(e.key)) {
                    e.preventDefault();
                  }
                }}
                customClass="m-0"
              />
            </Col>
            {(isCholaSelected || isIciciSelected) && (
              <Col lg={12}>
                <SelectDropdown
                  id={"workerType"}
                  label={isIciciSelected ? "Nature of Work" : "Type of Worker"}
                  options={workerTypeList.map((item) => ({
                    name: item.displayValue,
                    value: item.id,
                  }))}
                  name="workerType"
                  placeholder={
                    isIciciSelected
                      ? "Search Nature of Work"
                      : "Search Worker Type"
                  }
                  onChange={(value, option) =>
                    handleWorkerDetailChange("workerType", option)
                  }
                  required
                  search
                  value={workerDetails.workerType?.value || ""}
                  renderValue={(valueProps) => (
                    <input
                      id="worker-type-input"
                      className={`select-search-input ${
                        valueProps.className || ""
                      }`}
                      {...valueProps}
                    />
                  )}
                />
              </Col>
            )}
          </Row>
        </Form>
      </StepsContainer>

      {isReview && <div style={{ marginBottom: "16px" }}></div>}

      {/* Risk Location Section */}
      <StepsContainer title="Risk Location To Be Covered" isReview={isReview}>
        <FormTipsBadge text="Please enter the correct details. These details will affect your policy premium." />
        <Row className="g-4">
          {requiresSpecificRiskLocation ? null : (
            <Col lg={12}>
              <SelectDropdown
                id={"panIndia"}
                label={"Risk Location"}
                options={[
                  {
                    name: "All India Coverage",
                    value: "true",
                  },
                  {
                    name: "Specific Location",
                    value: "false",
                  },
                ]}
                name="panIndia"
                required
                placeholder="Select Risk Location"
                value={panIndiaRiskLocation ? "true" : "false"}
                onChange={(value) => handlePanIndiaChange(value === "true")}
                search
                renderValue={(valueProps) => (
                  <input
                    id="state-input"
                    className={`select-search-input ${
                      valueProps.className || ""
                    }`}
                    {...valueProps}
                  />
                )}
              />
            </Col>
          )}
          {!panIndiaRiskLocation ? (
            <>
              <Col lg={12}>
                <FloatInput
                  name="address"
                  label="Risk Address"
                  type="text"
                  as="textarea"
                  value={workerDetails.address || ""}
                  onChange={(e) =>
                    handleWorkerDetailChange("address", e.target.value)
                  }
                  placeholder="Example: 3rd Floor, BimaKavach, 1203A, 25th B Main Rd, Sector 2, HSR Layout, Bengaluru, Karnataka 560102"
                  isAlwaysFloat={true}
                  required={true}
                  isInvalid={
                    invalid.address || (error && !workerDetails.address)
                  }
                  errors={invalid.address && "Please enter address"}
                  customClass="m-0"
                />
              </Col>
              <Col md={6} lg={12} xl={6}>
                <SelectDropdown
                  id={"state"}
                  label={"Risk State"}
                  options={stateList.map((item) => ({
                    name: item.state_name,
                    value: item.state_code,
                    data: item,
                  }))}
                  name="state"
                  required
                  placeholder="Select State"
                  value={workerDetails.state?.value || null}
                  onChange={(value, option) => {
                    handleWorkerDetailChange("state", option);

                    // Reset dependent fields
                    handleWorkerDetailChange("city", "");
                    handleWorkerDetailChange("pincode", "");
                    // Load cities
                    if (value) {
                      getCityListAPI(value);
                    }
                  }}
                  search
                  renderValue={(valueProps) => (
                    <input
                      id="state-input"
                      className={`select-search-input ${
                        valueProps.className || ""
                      }`}
                      {...valueProps}
                    />
                  )}
                />
              </Col>
              <Col md={6} lg={12} xl={6}>
                <SelectDropdown
                  id={"city"}
                  label={"Risk City"}
                  options={cityList.map((item) => ({
                    name: item.city_district_name,
                    value: item.city_district_code,
                    data: item,
                  }))}
                  name="city"
                  placeholder="Select City"
                  search
                  required
                  value={workerDetails.city?.value || ""}
                  onChange={(value, option) => {
                    handleWorkerDetailChange("city", option);
                    // Reset dependent field
                    handleWorkerDetailChange("pincode", "");
                    // Load pincodes
                    if (value) {
                      getPinCodeListAPI(value);
                    }
                  }}
                  disabled={!workerDetails.state?.value}
                  renderValue={(valueProps) => (
                    <input
                      id="city-input"
                      className={`select-search-input ${
                        valueProps.className || ""
                      }`}
                      {...valueProps}
                    />
                  )}
                />
              </Col>
              <Col md={12} lg={12} xl={12}>
                <SelectDropdown
                  id={"pincode"}
                  label={"Pincode"}
                  options={pincodeList.map((item) => ({
                    name: item.pincode,
                    value: item.pincode,
                    data: item,
                  }))}
                  name="pincode"
                  placeholder="Select Pincode"
                  search
                  required
                  value={workerDetails.pincode?.value || ""}
                  onChange={(value, option) =>
                    handleWorkerDetailChange("pincode", option)
                  }
                  disabled={!workerDetails.city?.value}
                  renderValue={(valueProps) => (
                    <input
                      id="pincode-input"
                      className={`select-search-input ${
                        valueProps.className || ""
                      }`}
                      {...valueProps}
                    />
                  )}
                />
              </Col>
            </>
          ) : null}
        </Row>
      </StepsContainer>

      {isIciciSelected && (
        <>
          <div style={{ marginBottom: "16px" }} />
          <StepsContainer title="Additional covers" isReview={isReview}>
            <div className="d-flex flex-column">
              {ICICI_COVER_OPTIONS.filter(
                ([field]) =>
                  field !== "cashlessFacility" ||
                  !isMedicalExtensionDisabled
              ).map(([field, label]) => (
                <SwitchFilterButton
                  key={field}
                  id={`icici-${field}`}
                  label={label}
                  value={workerDetails.iciciCovers?.[field] === true}
                  onChange={(value) => handleIciciCoverChange(field, value)}
                  disabled={isReview}
                  variant={4}
                  customClassName="w-100"
                />
              ))}
            </div>
          </StepsContainer>
        </>
      )}
    </>
  );
}
