import React, { useContext, useState } from "react";
import Image from "next/image";
import {
  Go_Digit_General_Insurance_Quote,
  Future_Generali_India_Insurance_Quote,
  NEXT_IMAGE_BASE_URL,
  isIciciLombardQuote,
} from "@/utils";
import {
  DOCUMENT_TYPE,
  documentsTypeOptions,
  getDocumentType,
} from "@/constant";

// Import the PurchaseFlowContext
import { usePurchaseFlow } from "@/ContextAPI/PurchaseFlowContext";
import StateContext from "@/StateContext";
import { isValidGST, isValidPAN } from "@/utils/validation";

import { Form, Row, Col } from "react-bootstrap";

import StepsContainer from "@/component/v3/PaymentElements/StepsCard/StepsContainer";
import FormTipsBadge from "@/component/v4/FormElements/FormTipsBadge";
import SelectDropdown from "@/component/v4/FormElements/SelectDropdown";
import FloatInput from "@/component/v3/FormElements/FloatInput";
import InsurerLoaderPopup from "@/component/v3/PaymentElements/InsurerLoaderPopup";

import ReviewEditModal from "./ReviewEditModal";
import ButtonItem from "../v3/Button";
import ArrowRight from "../v3/Icons/ArrowRight";
import BooleanRadio from "../v4/FormElements/BooleanRadio";
import ImageUpload from "@/component/v4/FormElements/ImageUpload";
import { toast } from "react-toastify";

export default function KYC({ isReview, isRetry }) {
  const [isGstOcrLoading, setIsGstOcrLoading] = useState(false);
  const { selectedQuote } = useContext(StateContext);

  // Use the PurchaseFlowContext
  const {
    companyDetails: savedCompanyDetails,
    fileName,
    companyInvalid,
    isSoleProprietor,
    isSoleHaveGST,
    soleProprietorDetails,
    setSoleProprietorDetails,
    setCompanyDetails: setContextCompanyDetails,
    setFileName,
    setCompanyInvalid,
    handleFileUpload,
    removeFile,
    showSoleProprietorGSTModal,
    setShowSoleProprietorGSTModal,
    hasSoleProprietorGSTIN,
    setHasSoleProprietorGSTIN,
    goToNextStep,
  } = usePurchaseFlow();
  const isFutureGeneraliQuote =
    selectedQuote?.insurer?.leadSchemaName ===
    Future_Generali_India_Insurance_Quote;
  const isIciciSelected = isIciciLombardQuote(selectedQuote);
  const isPanCardRequired = isFutureGeneraliQuote || isIciciSelected;
  const mandatoryUploadMessage = isFutureGeneraliQuote
    ? ". This is mandatory for Future Generali."
    : isIciciSelected
    ? ". This is mandatory for ICICI Lombard."
    : "";

  const showGstOcrFields = Boolean(
    savedCompanyDetails?.gst_file && fileName?.gst_file
  );
  const hidePanFileUpload =
    selectedQuote?.insurer?.leadSchemaName === Go_Digit_General_Insurance_Quote;

  const handleKycFileUpload = async (files, fileType) => {
    if (fileType !== "gst_file") {
      await handleFileUpload(files, fileType);
      return;
    }

    setIsGstOcrLoading(true);
    try {
      await handleFileUpload(files, fileType);
    } finally {
      setIsGstOcrLoading(false);
    }
  };

  const handleChange = (e, field) => {
    if (isSoleProprietor && !isSoleHaveGST && field === "document_number") {
      const value = e.target.value.toUpperCase();
      setSoleProprietorDetails({ ...soleProprietorDetails, [field]: value });
      return;
    }
    if (!fileName.gst_file && field === "gst_no") {
      toast.info(
        "This is currently disabled. Kindly Upload the GST Certificate Upload field first"
      );
      return;
    }
    const value = e.target.value.toUpperCase();
    setContextCompanyDetails({ ...savedCompanyDetails, [field]: value });

    if (field === "gst_no") {
      setCompanyInvalid((prev) => ({
        ...prev,
        gst_no: !value?.trim() || !isValidGST(value),
      }));
    }

    if (field === "pan_no") {
      setCompanyInvalid((prev) => ({
        ...prev,
        pan_no: !value?.trim() || !isValidPAN(value),
      }));
    }
  };

  if (isSoleProprietor && !isSoleHaveGST) {
    return (
      <StepsContainer title="KYC Details" isReview={isReview}>
        <FormTipsBadge
          text={
            isRetry
              ? "To avoid any further delay, we suggest uploading a clear & correct photo/PDF of your documents. This will help us process your KYC smoothly & get your policy issued faster."
              : "As per IRDAI guidelines, completing KYC is mandatory to issue your policy."
          }
        />
        <Form onSubmit={(e) => e.preventDefault()}>
          <Row className="g-4">
            <Col lg={12}>
              <SelectDropdown
                id={"document_type"}
                options={documentsTypeOptions}
                label={
                  isIciciSelected ? "Proof of Address Type" : "Type of Document"
                }
                placeholder={`Select Document Type`}
                value={soleProprietorDetails?.document_type}
                onChange={(value, option) => {
                  const documentsArr =
                    savedCompanyDetails?.sole_proprietor_details
                      ?.sole_proprietor_documents || [];

                  const documents = documentsArr.find(
                    (doc) => doc.document_type === value
                  );

                  const document_details = {
                    document_number: documents?.document_number || "",
                    document_file_1: documents?.document_file_1 || "",
                    document_file_2: documents?.document_file_2 || "",
                  };

                  setSoleProprietorDetails({
                    ...soleProprietorDetails,
                    document_type: value,
                    ...document_details,
                  });

                  setFileName((prev) => ({
                    ...prev,
                    document_file_1: documents?.document_file_1?.substring(
                      documents?.document_file_1.lastIndexOf("/") + 1
                    ),
                    document_file_2: documents?.document_file_2?.substring(
                      documents?.document_file_2.lastIndexOf("/") + 1
                    ),
                  }));
                }}
                search
                required
                isInvalid={
                  companyInvalid?.document_type &&
                  !soleProprietorDetails?.document_type
                }
                className={`${
                  companyInvalid?.document_type &&
                  !soleProprietorDetails?.document_type
                    ? "is-invalid"
                    : ""
                } select-search`}
                renderValue={(valueProps) => (
                  <input
                    id={`sole-kyc-document-type-input`}
                    className={`select-search-input ${
                      valueProps.className || ""
                    }`}
                    {...valueProps}
                  />
                )}
              />
              {companyInvalid.pan_no &&
                !soleProprietorDetails?.document_type && (
                  <>
                    <span
                      id="error-sole-kyc-document-type"
                      className="small text-danger"
                    >
                      * Please select Document Type
                    </span>
                  </>
                )}
            </Col>
            {soleProprietorDetails?.document_type && (
              <>
                <Col lg={12}>
                  <FloatInput
                    name="document_number"
                    label={getDocumentType(
                      soleProprietorDetails?.document_type
                    )}
                    type="text"
                    value={soleProprietorDetails?.document_number}
                    onChange={(e) => handleChange(e, "document_number")}
                    required={true}
                    isInvalid={
                      companyInvalid?.document_number &&
                      !soleProprietorDetails?.document_number
                    }
                    maxLength={
                      soleProprietorDetails?.document_type ===
                      DOCUMENT_TYPE.AADHAR_CARD
                        ? 12
                        : soleProprietorDetails?.document_type ===
                          DOCUMENT_TYPE.PASSPORT
                        ? 8
                        : soleProprietorDetails?.document_type ===
                          DOCUMENT_TYPE.VOTER_ID
                        ? 10
                        : 16
                    }
                    // errors={error && "Please write correct Document Number"}
                    customClass="m-0"
                  />
                </Col>
                <Col lg={12}>
                  <p className="font14-m text-gray-light m-0">
                    Please Upload PDF Files or Images of the Front & Back of
                    Your {getDocumentType(soleProprietorDetails?.document_type)}
                  </p>
                  <hr className="mt-1"></hr>
                  <Row className="g-4">
                    <Col lg={12} xl={6}>
                      <ImageUpload
                        fileName={fileName.document_file_1}
                        fileKey="document_file_1"
                        onUpload={handleFileUpload}
                        onRemove={removeFile}
                        label={
                          getDocumentType(
                            soleProprietorDetails?.document_type
                          ) + " Front"
                        }
                      />
                    </Col>
                    <Col lg={12} xl={6}>
                      <ImageUpload
                        fileName={fileName.document_file_2}
                        fileKey="document_file_2"
                        onUpload={handleFileUpload}
                        onRemove={removeFile}
                        label={
                          getDocumentType(
                            soleProprietorDetails?.document_type
                          ) + " Back"
                        }
                      />
                    </Col>
                  </Row>
                </Col>
              </>
            )}
            {isIciciSelected && (
              <Col lg={12}>
                <ImageUpload
                  fileName={fileName.pan_card}
                  fileKey="pan_card"
                  onUpload={handleKycFileUpload}
                  onRemove={removeFile}
                  label="PAN Card"
                  title="Please upload a PDF file or image of your PAN Card"
                />
              </Col>
            )}
          </Row>
        </Form>

        {/* SoleProprietor KYC modal */}
        <ReviewEditModal //todo: rename component
          show={showSoleProprietorGSTModal}
          handleClose={() => setShowSoleProprietorGSTModal(false)}
          title={"Few More Details"}
          footerButton={
            <div
              style={{
                backgroundColor: "var(--whiteBg)",
                position: "absolute",
                left: 0,
                right: 0,
                bottom: 0,
                padding: "24px",
                borderTop: "1px solid var(--greyBg)",
                boxShadow: "0 8px 24px 0 #A9ACB199",
                zIndex: 9,
              }}
            >
              <ButtonItem
                id="purchase-flow-confirm-and-continue-btn"
                title={"Confirm and Continue"}
                size="medium"
                isFontNormal={true}
                variante="secondary"
                rightIcon={<ArrowRight />}
                onClick={goToNextStep}
                className="w-100"
                disabled={
                  !hasSoleProprietorGSTIN ||
                  (hasSoleProprietorGSTIN === "Yes" &&
                    !savedCompanyDetails.gst_no)
                }
              />
            </div>
          }
        >
          <BooleanRadio
            label={"Do You Have a GST Registration Certificate?"}
            name={"Do You Have a GST Registration Certificate?"}
            options={[
              {
                sequence: 1,
                value: "Yes",
              },
              {
                sequence: 2,
                value: "No",
              },
            ]}
            selectedValue={hasSoleProprietorGSTIN}
            required={true}
            onChange={(option) => {
              setHasSoleProprietorGSTIN(option.value);
            }}
          />

          {hasSoleProprietorGSTIN === "Yes" && (
            <FloatInput
              name="GSTIN"
              label="GSTIN Number*"
              type="text"
              value={savedCompanyDetails.gst_no}
              onChange={(e) => handleChange(e, "gst_no")}
              customClass="m-0"
            />
          )}
        </ReviewEditModal>
      </StepsContainer>
    );
  }

  return (
    <StepsContainer title="KYC Details" isReview={isReview}>
      <FormTipsBadge
        text={
          isRetry
            ? "To avoid any further delay, we suggest uploading a clear & correct photo/PDF of your documents. This will help us process your KYC smoothly & get your policy issued faster."
            : "As per IRDAI guidelines, completing KYC is mandatory to issue your policy."
        }
      />
      <Form onSubmit={(e) => e.preventDefault()}>
        <Row className="g-4">
          <Col lg={12}>
            <ImageUpload
              fileName={fileName.gst_file}
              fileKey="gst_file"
              onUpload={handleKycFileUpload}
              onRemove={removeFile}
              label={
                isPanCardRequired
                  ? "GST Certificate*"
                  : "GST Certificate"
              }
              title={`Please Upload a PDF File of Your GST Certificate${mandatoryUploadMessage}`}
              validExtensions={[".pdf"]} // only pdf in GST
            />
          </Col>
          {showGstOcrFields && (
            <>
              <Col lg={12}>
                <FloatInput
                  name="GST_ID"
                  label="GST Number"
                  type="text"
                  value={savedCompanyDetails.gst_no}
                  onChange={(e) => handleChange(e, "gst_no")}
                  isInvalid={companyInvalid.gst_no}
                  errors={
                    // !savedCompanyDetails.gst_no
                    //   ? "Please enter GST Number"
                    //   :
                    companyInvalid.gst_no
                      ? "Please write correct GST Number"
                      : ""
                  }
                  onClick={(e) => {
                    if (!fileName.gst_file) {
                      toast.info(
                        "This is currently disabled. Kindly Upload the GST Certificate Upload field first"
                      );
                    }
                  }}
                  required={true}
                  customClass="m-0"
                  maxLength={15}
                />
              </Col>
              <Col lg={12}>
                <FloatInput
                  name="PAN_No"
                  label="PAN Card Number"
                  type="text"
                  value={savedCompanyDetails.pan_no}
                  onChange={(e) => handleChange(e, "pan_no")}
                  isInvalid={companyInvalid.pan_no}
                  errors={
                    // companyInvalid.pan_no && !savedCompanyDetails.pan_no
                    //   ? "Please enter PAN Number"
                    //   :
                    companyInvalid.pan_no
                      ? "Please write correct PAN Number"
                      : ""
                  }
                  required={true}
                  customClass="m-0"
                  maxLength={10}
                />
              </Col>
            </>
          )}
          {!hidePanFileUpload && (
            <Col lg={12}>
              <ImageUpload
                fileName={fileName.pan_card}
                fileKey="pan_card"
                onUpload={handleKycFileUpload}
                onRemove={removeFile}
                label={isPanCardRequired ? "PAN Card*" : "PAN Card"}
                title={`Please Upload a PDF File or Image of Your PAN Card${mandatoryUploadMessage}`}
              />
            </Col>
          )}
        </Row>
      </Form>
      <InsurerLoaderPopup
        show={isGstOcrLoading}
        title="Fetching GST details"
        description="Please wait while we read your GST certificate."
        steps={[
          "Uploading GST Certificate",
          "Reading GST Certificate",
          "Fetching GST Details",
          "Almost Done!",
        ]}
      />
    </StepsContainer>
  );
}
