import React, { useEffect, useState, useContext } from "react";
import { getAreaCodeList } from "@/services/marineService";
import { DOCUMENT_TYPE } from "@/constant";

// Import the PurchaseFlowContext
import { usePurchaseFlow } from "@/ContextAPI/PurchaseFlowContext";
import StateContext from "@/StateContext";

import { toast } from "react-toastify";
import DateInput from "@/component/v4/FormElements/DateInput";

import { Form, Row, Col } from "react-bootstrap";

import StepsContainer from "@/component/v3/PaymentElements/StepsCard/StepsContainer";
import FormTipsBadge from "@/component/v4/FormElements/FormTipsBadge";
import FloatInput from "@/component/v3/FormElements/FloatInput";
import SoleProprietorForm from "@/component/v3/Forms/SoleProprietorForm/index.js";
import SelectDropdown from "@/component/v4/FormElements/SelectDropdown";
import {
  Cholamandalam_MS_General_Insurance_Quote,
  Go_Digit_General_Insurance_Quote,
  isIciciLombardQuote,
} from "@/utils";
import { isValidGST, isValidPAN } from "@/utils/validation";

export default function CompanyDetails({ isReview }) {
  const { selectedQuote, currentProductId } = useContext(StateContext);
  // Use the PurchaseFlowContext
  const {
    companyDetails: savedCompanyDetails,
    companyInvalid,
    companyError,
    isSoleProprietor,
    isSoleHaveGST,
    soleProprietorDetails,
    setSoleProprietorDetails,
    setCompanyDetails: setContextCompanyDetails,
    setCompanyInvalid,
    setFileUploadLoading,
  } = usePurchaseFlow();

  const [areaCodeOptions, setAreaCodeOptions] = useState([]);
  
  const isCholaSelected =
    selectedQuote?.insurer?.leadSchemaName ===
    Cholamandalam_MS_General_Insurance_Quote;
  
    const shouldShowSolePropAreaCode =
    Number(currentProductId) === 17 && isCholaSelected;

  const shouldCollectSoleProprietorAddress = [
    Cholamandalam_MS_General_Insurance_Quote,
    Go_Digit_General_Insurance_Quote,
  ].includes(selectedQuote?.insurer?.leadSchemaName) ||
    isIciciLombardQuote(selectedQuote);

  useEffect(() => {
    if (savedCompanyDetails && savedCompanyDetails?.pincode) {
      if (savedCompanyDetails?.pincode?.length === 6) {
        getAreaCodeListAPI(savedCompanyDetails.pincode);
      }
    }
  }, [savedCompanyDetails?.pincode]);

  const getAreaCodeListAPI = async (pincode) => {
    const res = await getAreaCodeList(pincode);
    // Assuming you want to store this in state, you would need to add a setter for this
    // For now, we'll just log it
    if (res && Array.isArray(res)) {
      const options = res.map((item) => ({
        name: item.area,
        value: item.area_code,
        data: item,
      }));
      setAreaCodeOptions(options);
    }
  };

  const handleChange = (e, field) => {
    // Handle different types of events
    let value;
    if (e && e.target) {
      // Standard input event
      value = e.target.value;
    } else if (e && e.$isDayjsObject) {
      // Dayjs object (from DatePicker)
      value = e;
    } else if (
      typeof e === "string" ||
      typeof e === "number" ||
      e instanceof Date
    ) {
      // Direct value passed (e.g., from DatePicker)
      value = e;
    } else {
      // Fallback
      value = "";
    }

    // Convert to uppercase for text inputs (but not for dates)
    // if (
    //   field !== "incorporation_date" &&
    //   field !== "dob" &&
    //   typeof value === "string"
    // ) {
    //   value = value.toUpperCase();
    // }

    // Ensure savedCompanyDetails exists before updating
    if (savedCompanyDetails) {
      setContextCompanyDetails({ ...savedCompanyDetails, [field]: value });

      // if (field === "gst_no" && !isValidGST(value)) {
      //   setCompanyInvalid((prev) => ({ ...prev, gst_no: true }));
      // } else if (field === "gst_no") {
      //   setCompanyInvalid((prev) => ({ ...prev, gst_no: false }));
      // }

      // if (field === "pan_no" && !isValidPAN(value)) {
      //   setCompanyInvalid((prev) => ({ ...prev, pan_no: true }));
      // } else if (field === "pan_no") {
      //   setCompanyInvalid((prev) => ({ ...prev, pan_no: false }));
      // }
    }
  };

  return (
    <StepsContainer
      title={
        isSoleProprietor && !isSoleHaveGST
          ? "Sole Proprietor Details"
          : `Company Details`
      }
      isReview={isReview}
    >
      <FormTipsBadge
        text={
          isSoleProprietor && !isSoleHaveGST
            ? "Please enter the correct details. They will be shown on your policy document."
            : "Please enter the correct details. They will be shown on your policy document."
        }
      />
      <div className="pt-2">
        {isSoleProprietor && !isSoleHaveGST ? (
          <SoleProprietorForm
            isReview={isReview}
            soleProprietorDetails={soleProprietorDetails}
            setSoleProprietorDetails={setSoleProprietorDetails}
            error={companyError}
            invalid={companyInvalid}
            setInvalid={setCompanyInvalid}
            setFileUploadLoading={setFileUploadLoading}
            savedCompanyDetails={savedCompanyDetails}
            handleCompanyChange={handleChange}
          >
            {shouldCollectSoleProprietorAddress && (
              <>
                <Col md={12}>
                  <FloatInput
                    id="address"
                    as="textarea"
                    label="Address"
                    placeholder="Example: 3rd Floor, BimaKavach, 1203A, 25th B Main Rd, Sector 2, HSR Layout, Bengaluru, Karnataka 560102"
                    value={savedCompanyDetails.address || ""}
                    onChange={(e) => handleChange(e, "address")}
                    invalid={companyInvalid.address}
                    helperText={
                      companyInvalid.address ? "Please enter address" : ""
                    }
                    isAlwaysFloat={true}
                    required={true}
                    tooltip={`This address will be used for all policy-related communication.`}
                    customClass="mb-0"
                  />
                </Col>
                <Col md={12}>
                  <FloatInput
                    id="pincode"
                    type="text"
                    label="Pincode"
                    placeholder="Enter Pincode"
                    value={savedCompanyDetails.pincode || ""}
                    required={true}
                    onChange={(e) => {
                      if (e && e.target) {
                        const value = e.target.value;
                        if (value.length <= 6) {
                          handleChange(e, "pincode");
                          // if (value.length === 6) {
                          //   getAreaCodeListAPI(value);
                          // }
                        }
                      }
                    }}
                    invalid={companyInvalid.pincode}
                    helperText={
                      companyInvalid.pincode
                        ? "Please enter valid 6-digit pincode"
                        : ""
                    }
                    customClass="mb-0"
                  />
                </Col>
                {shouldShowSolePropAreaCode && (
                  <Col md={12}>
                    <SelectDropdown
                      id="solePropAreaCode"
                      label="Area Code"
                      options={areaCodeOptions}
                      name="Sole Proprietor Area Code"
                      placeholder="Select Area Code"
                      value={savedCompanyDetails.area_code}
                      onChange={(value) =>
                        handleChange({ target: { value } }, "area_code")
                      }
                      search
                      required={true}
                      error={
                        companyInvalid.area_code && "Please select Area Code"
                      }
                      disabled={
                        !savedCompanyDetails.pincode ||
                        areaCodeOptions.length === 0
                      }
                      renderValue={(valueProps) => (
                        <input
                          id="sole-prop-area-code-input"
                          className={`select-search-input ${
                            valueProps.className || ""
                          }`}
                          {...valueProps}
                        />
                      )}
                    />
                  </Col>
                )}
              </>
            )}
          </SoleProprietorForm>
        ) : (
          <Form onSubmit={(e) => e.preventDefault()}>
            <Row className="g-4">
              <Col md={12}>
                <FloatInput
                  id="address"
                  as="textarea"
                  label="Address"
                  placeholder="Example: 3rd Floor, BimaKavach, 1203A, 25th B Main Rd, Sector 2, HSR Layout, Bengaluru, Karnataka 560102"
                  value={savedCompanyDetails.address || ""}
                  onChange={(e) => handleChange(e, "address")}
                  invalid={companyInvalid.address}
                  helperText={
                    companyInvalid.address ? "Please enter address" : ""
                  }
                  isAlwaysFloat={true}
                  required={true}
                  tooltip={`This address will be used for all policy-related communication.`}
                  customClass="mb-0"
                />
              </Col>
              <Col md={6} lg={12} xl={6}>
                <FloatInput
                  id="placeOfIncorporation"
                  type="text"
                  label="Place of Incorporation"
                  placeholder="Enter Place of Incorporation"
                  value={savedCompanyDetails.place_of_incorporation || ""}
                  // onChange={(e) => handleChange(e, "place_of_incorporation")}
                  onChange={(e) => {
                    const value = e.target.value;
                    // Allow only letters and spaces
                    if (/^[a-zA-Z\s]*$/.test(value)) {
                      handleChange(e, "place_of_incorporation");
                    }
                  }}
                  invalid={companyInvalid.place_of_incorporation}
                  required={true}
                  helperText={
                    companyInvalid.place_of_incorporation
                      ? "Please enter place of incorporation"
                      : ""
                  }
                  customClass="mb-0"
                />
              </Col>
              <Col md={6} lg={12} xl={6}>
                <FloatInput
                  id="pincode"
                  type="text"
                  label="Pincode"
                  placeholder="Enter Pincode"
                  value={savedCompanyDetails.pincode || ""}
                  required={true}
                  onChange={(e) => {
                    if (e && e.target) {
                      const value = e.target.value;
                      if (value.length <= 6) {
                        handleChange(e, "pincode");
                      }
                    }
                  }}
                  invalid={companyInvalid.pincode}
                  helperText={
                    companyInvalid.pincode
                      ? "Please enter valid 6-digit pincode"
                      : ""
                  }
                  customClass="mb-0"
                />
              </Col>
              {isCholaSelected && (
                <Col md={6} lg={12} xl={6}>
                  <SelectDropdown
                    id="areaCode"
                    label="Area Code"
                    options={areaCodeOptions}
                    name="Area Code"
                    placeholder="Select Area Code"
                    value={savedCompanyDetails.area_code}
                    onChange={(value) =>
                      handleChange({ target: { value } }, "area_code")
                    }
                    search
                    required={true}
                    isInvalid={companyInvalid.area_code}
                    className={`${
                      companyInvalid.area_code ? "is-invalid" : ""
                    } select-search`}
                    disabled={
                      !savedCompanyDetails.pincode &&
                      areaCodeOptions.length === 0
                    }
                    renderValue={(valueProps) => (
                      <input
                        id={`area-code-input`}
                        className={`select-search-input ${
                          valueProps.className || ""
                        }`}
                        {...valueProps}
                      />
                    )}
                  />
                </Col>
              )}
              <Col md={6} lg={12} xl={6}>
                <DateInput
                  id="incorporation-date"
                  name="incorporation_date"
                  label="Incorporation Date"
                  required={true}
                  value={savedCompanyDetails.incorporation_date || ""}
                  onChange={(value) => handleChange(value, "incorporation_date")}
                  maxDate={new Date().toISOString().slice(0, 10)}
                  errors={companyInvalid.incorporation_date ? "Please enter incorporation date" : ""}
                  customClass="m-0"
                />
              </Col>
            </Row>
          </Form>
        )}
      </div>
    </StepsContainer>
  );
}
