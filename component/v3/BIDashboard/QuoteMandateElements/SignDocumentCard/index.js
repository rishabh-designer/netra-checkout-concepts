import React, { useContext, useEffect, useState } from "react";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL, SINGED_DOCUMENT_TYPE } from "@/utils";
import { useRouter, useSearchParams } from "next/navigation";
import { downloadFile, getPolicyDetails } from "@/services/dashboardService";
import {
  updateUserMandateLatter,
  updateUserProposalForm,
} from "@/services/clientService";
import StateContext from "@/StateContext";
import { popupOpenWithCheckingPermission } from "@/utils";
import { Skeleton } from "@mui/material";

import { Form } from "react-bootstrap";

import StepsContainer from "@/component/v3/PaymentElements/StepsCard/StepsContainer";
import FormTipsBadge from "@/component/v4/FormElements/FormTipsBadge";
import ButtonItem from "@/component/v3/Button";
import SuccessModal from "@/component/v3/Modal/SuccessModal";
import ImageUpload from "@/component/v4/FormElements/ImageUpload";

import SignDocumentIcon from "@/component/v4/Icons/SignDocumentIcon";
import DownloadIcon from "@/component/v3/Icons/DownloadIcon";
import TickIcon from "@/component/v3/Icons/TickIcon";
import ArrowRight from "@/component/v3/Icons/ArrowRight";

import style from "./style.module.css";
import ReviewConfirmModal from "@/component/v3/Modal/ReviewConfirmModal";
import {
  MIXPANEL_EVENTS,
  trackDashboardCta,
} from "@/utils/analytics/mixpanel";

const getPolicyAnalyticsProperties = (policy = {}) => ({
  "Product Name":
    policy?.product_data?.product?.name ||
    policy?.product_data?.name ||
    policy?.policyName ||
    "",
  "Insurer Name":
    policy?.insurer_data?.name ||
    policy?.insurerName ||
    policy?.insurer_name ||
    "",
});

export default function SignDocumentCard(props) {
  const {
    documentType,
    hideStepsContainer,
    policyId: policyIdProp,
    onUploadSuccess,
    downloadFileUrl = "",
    documentTypeLabel = "",
    showSuccessModal = true,
  } = props;
  const { currentClientDetails } = useContext(StateContext);

  const router = useRouter();
  const searchParam = useSearchParams();
  const policyId = policyIdProp || searchParam.get("policyId") || "";

  const [policyData, setPolicyData] = useState({});
  const [policyLoading, setPolicyLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [success, setSuccessUpload] = useState(false);
  const [clicked, setClicked] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [isChecked, setIsChecked] = useState(false);
  const [showSignDocumentStatus, setShowSignDocumentStatus] = useState(false);
  const displayDocumentType = documentTypeLabel || documentType;
  const uploadValidExtensions =
    documentType === SINGED_DOCUMENT_TYPE.MANDATE_LETTER
      ? [".pdf", ".docx", ".doc"]
      : [".pdf"];

  useEffect(() => {
    (async () => {
      if (policyId && policyId !== "") {
        try {
          const res = await getPolicyDetails({ policyId });
          if (res.status == 401) {
            setShowReviewConfirm(true);
            // router.push("/dashboard/login");
          } else if (res.status === 200) {
            const data = await res.json();
            setPolicyData(data);
            setPolicyLoading(false);
          }
        } catch (err) {
          setPolicyLoading(false);
        }
      }
    })();
  }, [policyId]);

  const handleDownload = () => {
    if (documentType === SINGED_DOCUMENT_TYPE.MANDATE_LETTER) {
      popupOpenWithCheckingPermission(
        "https://bimakavach-v2.s3.amazonaws.com/email/BKIB Mandate Letter.docx"
      );
      setClicked(true);
    } else if (documentType === SINGED_DOCUMENT_TYPE.QUOTE) {
      const proposalFileUrl = downloadFileUrl || policyData.proposalForm;
      if (proposalFileUrl)
        downloadFile(proposalFileUrl).then((res) =>
          popupOpenWithCheckingPermission(res.imageUrl, "_blank")
        );
      setClicked(true);
    }
  };

  const handleCancel = () => {
    setSuccessUpload(false);
    setUploadedFile(null);
  };

  const handleSignDocumentStatus = async () => {
    setLoading(true);
    const formData = new FormData();
    formData.append("file", uploadedFile);
    formData.append("policyId", policyId);

    if (documentType === SINGED_DOCUMENT_TYPE.MANDATE_LETTER) {
      trackDashboardCta(MIXPANEL_EVENTS.SIGN_MANDATE_MANUAL_SIGN_SUBMITTED, {
        user_id: currentClientDetails?.id,
        policy_id: policyId,
        ...getPolicyAnalyticsProperties(policyData),
      });
    } else if (documentType === SINGED_DOCUMENT_TYPE.QUOTE) {
      trackDashboardCta(MIXPANEL_EVENTS.SIGN_YOUR_QUOTE_MANUAL_SIGN_SUBMITTED, {
        user_id: currentClientDetails?.id,
        policy_id: policyId,
        ...getPolicyAnalyticsProperties(policyData),
      });
    }

    const res =
      documentType === SINGED_DOCUMENT_TYPE.MANDATE_LETTER
        ? await updateUserMandateLatter(formData)
        : await updateUserProposalForm(formData);

    if (res) {
      if (documentType === SINGED_DOCUMENT_TYPE.MANDATE_LETTER) {
        trackDashboardCta(MIXPANEL_EVENTS.SIGN_MANDATE_MANUAL_SIGN_SUCCESS, {
          user_id: currentClientDetails?.id,
          policy_id: policyId,
          ...getPolicyAnalyticsProperties(policyData),
        });
      } else if (documentType === SINGED_DOCUMENT_TYPE.QUOTE) {
        trackDashboardCta(MIXPANEL_EVENTS.SIGN_YOUR_QUOTE_MANUAL_SIGN_SUCCESS, {
          user_id: currentClientDetails?.id,
          policy_id: policyId,
          ...getPolicyAnalyticsProperties(policyData),
        });
      }
      setSuccessUpload(true);
      if (showSuccessModal) {
        setShowSignDocumentStatus(true);
      }
      onUploadSuccess?.(res);
      setLoading(false);
    }
  };

  const handleFileUpload = async (files) => {
    const file = files[0];
    if (file) {
      setUploadedFile(file);
    }
  };

  const goToDashboard = () => {
    router.push("/dashboard");
  };
  const goToMandateLetter = () => {
    trackDashboardCta(MIXPANEL_EVENTS.SIGN_MANDATE_CTA_CLICKED, {
      user_id: currentClientDetails?.id,
      policy_id: policyId,
      ...getPolicyAnalyticsProperties(policyData),
    });
    router.push(`/dashboard/sign-mandate-letter?policyId=${policyId}`);
  };

  const [showReviewConfirm, setShowReviewConfirm] = useState(false);

  const handleCloseReviewConfirm = () => {
    setShowReviewConfirm(false);
  };

  const handleSubmitReviewConfirm = async ({ isMobileVerified }) => {
    setShowReviewConfirm(false);

    if (isMobileVerified) {
      try {
        const res = await getPolicyDetails({ policyId });
        if (res.status === 200) {
          const data = await res.json();
          setPolicyData(data);
          setPolicyLoading(false);
        }
      } catch (err) {
        setPolicyLoading(false);
      }
    }
  };

  return (
    <>
      <StepsContainer
        icon={<SignDocumentIcon />}
        title={`Sign Your ${displayDocumentType} manually`}
        hideContainer={hideStepsContainer}
      >
        <FormTipsBadge
          text={`Please sign your ${displayDocumentType} to proceed with policy issuance.`}
        />
        {policyLoading && !currentClientDetails?.name ? (
          <div>
            <Skeleton
              variant="rounded"
              width={538}
              height={48}
              style={{ maxWidth: "100%" }}
            />
            <div className="mt-2">
              <Skeleton
                variant="rounded"
                width={538}
                height={48}
                style={{ maxWidth: "100%" }}
              />
            </div>
          </div>
        ) : documentType === SINGED_DOCUMENT_TYPE.QUOTE ? (
          <>
            {/* <p className="font18-m m-0">
              Hello, {currentClientDetails?.name}. Your{" "}
              {policyData?.policyName || "Policy"} payment has been completed
              successfully.
            </p> */}
            <p className="font18-m mt-2 mb-0">
              Your payment is complete. Download, sign, and upload your {displayDocumentType}.
            </p>
          </>
        ) : (
          <>
            <p className="font18-m m-0">
              You are almost there, {currentClientDetails?.name}. One last step to complete your policy.
            </p>
            <p className="font18-m mt-2 mb-0">
              Download, sign, and upload your mandate letter to proceed.
            </p>.
          </>
        )}
        <ButtonItem
          title={`Download ${clicked ? displayDocumentType + " Again" : displayDocumentType}`}
          variante={clicked ? "active" : "orange"}
          size="medium"
          rightIcon={<DownloadIcon />}
          disabled={policyLoading}
          onClick={handleDownload}
          className="mt-3 w-md-auto"
        />
        <Form id="signDocumentForm">
          {clicked && (
            <>
              <p className="font14-m text-gray-light mt-3 mb-0">
                {documentType === SINGED_DOCUMENT_TYPE.MANDATE_LETTER
                  ? `Please upload a PDF, DOC, or DOCX file of your signed ${displayDocumentType}`
                  : `Please upload a PDF file of your signed ${displayDocumentType}`}
              </p>
              <hr className="mt-1"></hr>
              {!uploadedFile && !success ? (
                <ImageUpload
                  fileKey="signedDocument"
                  onUpload={handleFileUpload}
                  onRemove={handleCancel}
                  label={`Upload Signed ${displayDocumentType}`}
                  validExtensions={uploadValidExtensions}
                />
              ) : (
                <div className={`${style.signUpldDcmnt} ${style.uploaded}`}>
                  <div className={style.signUpldDcmntInfo}>
                    <i>
                      <Image
                        src={`https://${NEXT_IMAGE_BASE_URL}/v4/icons/uploadedFileIcon.webp`}
                        width={80}
                        height={80}
                        alt="Successfully Uploaded Icon"
                      />
                    </i>
                    <h5 className="font14-b text-green mt-2 mb-0">
                      Successfully Uploaded!
                    </h5>
                    <h6 className="font12-m text-black-regular mb-0">
                      {uploadedFile.name} Has Been Uploaded.
                    </h6>
                    <button type="button" onClick={handleCancel}>
                      Cancel & Upload again
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
          {uploadedFile && (
            <>
              <hr></hr>
              <div className={style.signDcmntFrmFtr}>
                <div className={style.signDcmntCheckbox}>
                  <label
                    className="font16-m text-secondary"
                    htmlFor="authorisedSignatory"
                  >
                    <input
                      id="authorisedSignatory"
                      name="authorisedSignatory"
                      type="checkbox"
                      onChange={(e) => setIsChecked(e.target.checked)}
                    />
                    <i>{isChecked && <TickIcon />}</i>
                    <span>Signed by an authorised signatory</span>
                  </label>
                </div>
                <div className={style.signDcmntFtrBtn}>
                  <ButtonItem
                    title="Confirm and proceed"
                    variante="orange"
                    size="medium"
                    rightIcon={<ArrowRight />}
                    disabled={!isChecked}
                    loading={loading}
                    onClick={handleSignDocumentStatus}
                  />
                </div>
              </div>
            </>
          )}
        </Form>
      </StepsContainer>
      {showSuccessModal && (
        <SuccessModal
          show={showSignDocumentStatus}
          heading={
            documentType === SINGED_DOCUMENT_TYPE.QUOTE
              ? "Quote Signed Successfully!"
              : "Mandate Letter Signed!"
          }
          description={
            documentType === SINGED_DOCUMENT_TYPE.QUOTE
              ? "Your signed quote is uploaded. Next step: Upload your signed Mandate Letter to get your policy copy."
              : "Mandate Letter received! Your policy copy will be ready on your dashboard within 7-8 business days. You will get updates on email & WhatsApp."
          }
          isShield={true}
          footer={
            <>
              {documentType === SINGED_DOCUMENT_TYPE.QUOTE ? (
                <>
                  <ButtonItem
                    title="Go To Dashboard"
                    variante="ghost"
                    size="medium"
                    onClick={goToDashboard}
                    className="w-100"
                  />
                  <ButtonItem
                    title="Sign Mandate Letter"
                    variante="secondary"
                    size="medium"
                    onClick={goToMandateLetter}
                    className="w-100"
                  />
                </>
              ) : (
                <>
                  <ButtonItem
                    title="Go To Dashboard"
                    variante="secondary"
                    size="medium"
                    onClick={goToDashboard}
                    className="w-100"
                  />
                </>
              )}
            </>
          }
        />
      )}
      <ReviewConfirmModal
        is_mobile_verify
        show={showReviewConfirm}
        handleClose={handleCloseReviewConfirm}
        handleSubmit={handleSubmitReviewConfirm}
        isLoginUser={true}
      />
    </>
  );
}
