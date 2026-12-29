import React, { useContext, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL, SINGED_DOCUMENT_TYPE } from "@/utils";
import { useRouter } from "next/router";
import { toast } from "react-toastify";

import ContentModal from "@/component/new-components/ContentModal";
import PurchaseFlowStepper from "@/component/v4/PurchaseFlowStepper";
import ArrowRight from "@/component/v3/Icons/ArrowRight";
import ButtonItem from "@/component/v3/Button";
import ProposalFormSignModal from "@/component/new-components/PolicyDetails/ProposalFormSignModal";
import MandateSignModal from "@/component/new-components/PolicyDetails/MandateSignModal";
import SignDocumentCard from "@/component/v3/BIDashboard/QuoteMandateElements/SignDocumentCard";
import SuccessModal from "@/component/v3/Modal/SuccessModal";
import { getProposalQuestionAPI } from "@/services/dashboardService";
import {
  updateUserMandateLatter,
  updateUserProposalForm,
} from "@/services/clientService";
import StateContext from "@/StateContext";
import {
  MIXPANEL_EVENTS,
  trackDashboardCta,
} from "@/utils/analytics/mixpanel";

import style from "./style.module.css";

const AUTHORIZATION_FLOW_STEPS = [
  { key: "Fill Proposal Form", page_title: "Fill Proposal Form" },
  { key: "Authorise Form", page_title: "Authorise Form" },
  { key: "Authorise Mandate", page_title: "Authorise Mandate" },
  { key: "Await Insurer Approval", page_title: "Await Insurer Approval" },
];
const FILL_MODE_FLOW_STEPS = [
  { key: "Select Fill Mode", page_title: "Select Fill Mode" },
  { key: "Authorise Form", page_title: "Authorise Form" },
  { key: "Authorise Mandate", page_title: "Authorise Mandate" },
  { key: "Await Insurer Approval", page_title: "Await Insurer Approval" },
];

const STEP = {
  SELECT_FILL_MODE: "Select Fill Mode",
  AUTHORISE_FORM: "Authorise Form",
  AUTHORISE_MANDATE: "Authorise Mandate",
  AWAIT_APPROVAL: "Await Insurer Approval",
};

const DEFAULT_UPLOAD_SUCCESS_STATE = {
  show: false,
  heading: "",
  description: "",
  nextStep: null,
};

export default function ProposalAuthorizationModal({
  show,
  handleClose,
  policyId,
  companyId,
  proposalPdfUrl,
  mode = "authorization",
  proposalBaseParams = "",
  onCloseAfterUpload,
}) {
  const router = useRouter();
  const { currentClientDetails, currentClient } = useContext(StateContext);
  const [activeStep, setActiveStep] = useState(STEP.AUTHORISE_FORM);
  const [showProposalSignModal, setShowProposalSignModal] = useState(false);
  const [showMandateSignModal, setShowMandateSignModal] = useState(false);
  const [showManualMandateSignModal, setShowManualMandateSignModal] =
    useState(false);
  const [showManualProposalSignModal, setShowManualProposalSignModal] =
    useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [offlineProposalFileUrl, setOfflineProposalFileUrl] = useState("");
  const [hasUploadedDocument, setHasUploadedDocument] = useState(false);
  const [uploadSuccessState, setUploadSuccessState] = useState(
    DEFAULT_UPLOAD_SUCCESS_STATE,
  );

  useEffect(() => {
    if (show) {
      setActiveStep(
        mode === "fill-mode-selection"
          ? STEP.SELECT_FILL_MODE
          : STEP.AUTHORISE_FORM,
      );
      setShowProposalSignModal(false);
      setShowMandateSignModal(false);
      setShowManualMandateSignModal(false);
      setShowManualProposalSignModal(false);
      setIsSubmitting(false);
      setOfflineProposalFileUrl("");
      setHasUploadedDocument(false);
      setUploadSuccessState(DEFAULT_UPLOAD_SUCCESS_STATE);
    }
  }, [mode, show]);

  const hasValidPolicyId = useMemo(() => Number(policyId) > 0, [policyId]);
  const isQuoteAuthorization = mode === "quote-authorization";
  const signableDocumentLabel = isQuoteAuthorization
    ? "Quote"
    : "Proposal";

  const openUploadSuccess = ({ heading, description, nextStep }) => {
    setUploadSuccessState({
      show: true,
      heading,
      description,
      nextStep,
    });
  };

  const handleUploadSuccessClose = () => {
    setUploadSuccessState(DEFAULT_UPLOAD_SUCCESS_STATE);

    if (uploadSuccessState.nextStep) {
      setActiveStep(uploadSuccessState.nextStep);
    }
  };

  const handleModalClose = () => {
    if (uploadSuccessState.show) {
      handleUploadSuccessClose();
      return;
    }

    if (hasUploadedDocument) {
      onCloseAfterUpload?.();
    }

    if (mode === "fill-mode-selection") {
      handleClose?.();
      return;
    }

    handleClose?.();
  };

  const goToProposalOnline = () => {
    handleClose?.();
    if (!proposalBaseParams) return;
    router.push(`/proposal-form/online/?${proposalBaseParams}`);
  };

  const goToProposalOffline = async () => {
    if (!proposalBaseParams) return;

    const params = new URLSearchParams(proposalBaseParams);
    const productId = params.get("productId") || "";
    const insurerId = params.get("insurerId") || "";

    if (!productId || !insurerId) {
      toast.error("Product or insurer is missing.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await getProposalQuestionAPI({ productId, insurerId });
      if (!res || res.status !== 200) {
        throw new Error("Unable to fetch proposal form.");
      }
      const proposalForm = await res.json();
      const fileUrl = proposalForm?.file || "";
      if (!fileUrl) {
        toast.error("Offline proposal form file is not available.");
        return;
      }
      setOfflineProposalFileUrl(fileUrl);
      setActiveStep(STEP.AUTHORISE_FORM);
    } catch (error) {
      toast.error("Unable to load offline proposal form.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUploadSignedProposal = async (blob) => {
    if (!hasValidPolicyId) {
      throw new Error("Missing policyId");
    }

    setIsSubmitting(true);
    try {
      if (isQuoteAuthorization) {
        trackDashboardCta(MIXPANEL_EVENTS.SIGN_YOUR_QUOTE_ESIGN_SUBMITTED, {
          user_id: currentClientDetails?.id || currentClient?.id,
          policy_id: policyId,
        });
      }
      const signedFile = new File([blob], "signed-proposal-form.pdf", {
        type: "application/pdf",
      });

      const formData = new FormData();
      formData.append("file", signedFile);
      formData.append("policyId", String(policyId));

      const res = await updateUserProposalForm(formData);
      if (!res) {
        throw new Error("Unable to upload signed proposal form.");
      }

      setHasUploadedDocument(true);
      if (isQuoteAuthorization) {
        trackDashboardCta(MIXPANEL_EVENTS.SIGN_YOUR_QUOTE_ESIGN_SUCCESS, {
          user_id: currentClientDetails?.id || currentClient?.id,
          policy_id: policyId,
        });
      }
      toast.success("Signed Proposal Form uploaded successfully.");
      setShowProposalSignModal(false);
      openUploadSuccess({
        heading: `${signableDocumentLabel} Signed Successfully!`,
        description: `Your signed ${signableDocumentLabel.toLowerCase()} is uploaded. Next step: Upload your signed Mandate Letter to get your policy copy.`,
        nextStep: STEP.AUTHORISE_MANDATE,
      });
      return true;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUploadSignedMandate = async (blob) => {
    if (!hasValidPolicyId) {
      throw new Error("Missing policyId");
    }

    setIsSubmitting(true);
    try {
      const signedFile = new File([blob], "signed-mandate-letter.pdf", {
        type: "application/pdf",
      });

      const formData = new FormData();
      formData.append("file", signedFile);
      formData.append("policyId", String(policyId));

      const res = await updateUserMandateLatter(formData);
      if (!res) {
        throw new Error("Unable to upload signed mandate letter.");
      }

      setHasUploadedDocument(true);
      toast.success("Signed Mandate Letter uploaded successfully.");
      setShowMandateSignModal(false);
      openUploadSuccess({
        heading: "Mandate Letter Signed!",
        description:
          "Mandate Letter received! Your policy copy will be ready on your dashboard within 7-8 business days. You will get updates on email & WhatsApp.",
        nextStep: STEP.AWAIT_APPROVAL,
      });
      return true;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAutoSignProposal = () => {
    if (!proposalPdfUrl) {
      toast.error(
        `${
          isQuoteAuthorization ? "Quote" : "Proposal form"
        } PDF is not available yet.`,
      );
      return;
    }
    setShowProposalSignModal(true);
  };

  const ActionCard = ({
    title,
    description,
    showNewBadge = false,
    onAction,
    className = "",
  }) => (
    <div className={`${style.actionCard} ${isSubmitting ? style.disabled : ""} ${className}`} onClick={onAction}>
      <div className={style.actionCardHeader}>
        <h4 className="font16-b">{title}</h4>
        {showNewBadge ? <span className={style.newBadge}><span></span> Recommended </span> : null}
      </div>
      <div className={style.actionCardFooter}>
        <p className="font14-m text-gray-light">{description}</p>
        <span className={style.actionArrow}>
          <ArrowRight />
        </span>
      </div>
    </div>
  );

  const renderStepBody = () => {
    if (activeStep === STEP.SELECT_FILL_MODE) {
      return (
        <>
          <div className={style.stepGridHdr}>
            <h4 className="font24-b text-secondary mt-3 mb-2">
              Choose how to fill your proposal form
            </h4>
            <p className="font16-m text-secondaryLight mb-3">
              Fill your proposal form online or download it to complete offline
            </p>
          </div>
          <div className={style.stepGrid}>
            <ActionCard
              title="Fill Online"
              description="Complete your proposal form online in a few clicks"
              showNewBadge={true}
              onAction={goToProposalOnline}
              className={style.hideOnMobile}
            />
            <div className={style.mobileInfoCard}>
              <div className={style.mobileInfoCardIcon}>
                <DesktopIcon />
              </div>
              <div className={style.mobileInfoCardContent}>
                <h5 className="font16-b text-secondary">
                  Fill online on a laptop or computer
                </h5>
                <p className="font14-m text-secondaryLight mb-0">
                  For a better experience, please use a laptop or desktop to fill the proposal form online.
                </p>
              </div>
            </div>
            <ActionCard
              title="Fill Offline"
              description="Download the form, fill it, and upload it later"
              onAction={goToProposalOffline}
            />
          </div>
        </>
      );
    }

    if (activeStep === STEP.AUTHORISE_FORM) {
      if (mode === "fill-mode-selection") {
        return (
          <>
            <div className={style.stepGridHdr}>
              <h4 className="font24-b text-secondary mt-3 mb-2">
                Sign your {signableDocumentLabel}
              </h4>
              <p className="font16-m text-secondaryLight mb-3">
                Download, sign and upload your {signableDocumentLabel} to proceed.
              </p>
            </div>
            <SignDocumentCard
              documentType={SINGED_DOCUMENT_TYPE.QUOTE}
              documentTypeLabel={signableDocumentLabel}
              hideStepsContainer={true}
              policyId={String(policyId || "")}
              downloadFileUrl={offlineProposalFileUrl}
              showSuccessModal={false}
              onUploadSuccess={() => {
                setHasUploadedDocument(true);
                openUploadSuccess({
                  heading: `${signableDocumentLabel} Signed Successfully!`,
                  description: `Your signed ${signableDocumentLabel.toLowerCase()} is uploaded. Next step: Upload your signed Mandate Letter to get your policy copy.`,
                  nextStep: STEP.AUTHORISE_MANDATE,
                });
              }}
            />
          </>
        );
      }

      return (
          <>
            <div className={style.stepGridHdr}>
              <h4 className="font24-b text-secondary mt-3 mb-2">
                Sign your {signableDocumentLabel}
              </h4>
              <p className="font16-m text-secondaryLight mb-3">
                Download, sign, and upload your{" "}
                {signableDocumentLabel}{" "}to proceed. This will help us issue your policy faster.
              </p>
            </div>
          <div className={style.stepGrid}>
            <ActionCard
              title={
                isQuoteAuthorization ? "Manual Quote Sign" : "Manual Signing"
              }
              description={`Download, sign, and upload your ${signableDocumentLabel}`}
              onAction={() => {
                trackDashboardCta(
                  MIXPANEL_EVENTS.SIGN_YOUR_PROPOSAL_OPTION_SELECTED,
                  {
                    user_id: currentClientDetails?.id || currentClient?.id,
                    policy_id: policyId,
                    option: "Manual Sign",
                  },
                );
                setShowManualProposalSignModal(true);
              }}
            />
            <ActionCard
              title={isQuoteAuthorization ? "Sign Quote digitally" : "Sign digitally"}
              description={`Complete your ${signableDocumentLabel} online in a few clicks.`}
              showNewBadge={true}
              onAction={() => {
                trackDashboardCta(
                  MIXPANEL_EVENTS.SIGN_YOUR_PROPOSAL_OPTION_SELECTED,
                  {
                    user_id: currentClientDetails?.id || currentClient?.id,
                    policy_id: policyId,
                    option: "eSign",
                  },
                );
                handleAutoSignProposal();
              }}
            />
          </div>
        </>
      );
    }

    if (activeStep === STEP.AUTHORISE_MANDATE) {
      return (
        <>
          <div className={style.stepGridHdr}>
            <h4 className="font24-b text-secondary mt-3 mb-2">
              Sign Your Mandate Letter
            </h4>
            <p className="font16-m text-secondaryLight mb-3">
              Download, sign, and upload your mandate letter to proceed. This will help us issue your policy without delays.
            </p>
          </div>
          <div className={style.stepGrid}>
            <ActionCard
              title="Manual signing"
              description="Download, sign, and upload your mandate letter."
              onAction={() => setShowManualMandateSignModal(true)}
            />
            <ActionCard
              title="Sign online"
              description="Review and sign your mandate letter digitally in a few clicks."
              showNewBadge={true}
              onAction={() => setShowMandateSignModal(true)}
            />
          </div>
        </>
      );
    }

    return (
      <div className={style.awaitCard}>
        <div className={style.awaitIconPlaceholder}>
          <div className={style.awaitRotateIcon}>
            <i>
              <Image
                src={`https://${NEXT_IMAGE_BASE_URL}/v4/icons/checkRotateIcon.svg`}
                width={44}
                height={35}
                alt="Preview Icon"
              />
            </i>
          </div>
        </div>
        <div className={style.awaitInfo}>
          <span className={style.awaitTagBtn}>
            <i className="text-black">
              <DocumentIcon />
            </i>
            <span className="font14-m text-secondary">
              {signableDocumentLabel} Submitted
            </span>
          </span>
          <h4 className="font24-b text-secondary">Your Policy Is On The Way!</h4>
          {<p className="font16-m">
            You’re all set. We’ve received your signed documents and are processing your policy.
          </p> }
          <p className="font16-m mb-0">We’ll notify you once it’s ready.
          </p>
          <div className={style.awaitFooter}>
            <ButtonItem
              title="Okay!"
              size="medium"
              variante="secondary"
              onClick={handleModalClose}
            />
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <ContentModal
        show={show}
        handleClose={handleModalClose}
        title={
          mode === "fill-mode-selection"
            ? "Fill Proposal Form"
            : "Authorise Your Form"
        }
        modalClassName={style.authorizationModal}
        bodyClassName={style.authorizationBody}
      >
        <PurchaseFlowStepper
          steps={
            mode === "fill-mode-selection"
              ? FILL_MODE_FLOW_STEPS
              : AUTHORIZATION_FLOW_STEPS
          }
          activeStep={activeStep}
          customClass={style.stepsCard}
        />
        {/* <div className={style.stepsWrap}>
          <div className={style.stepsLabels}>
            {FLOW_STEPS.map((step) => (
              <span key={step.key} className="font12-m">
                {step.page_title}
              </span>
            ))}
          </div>
        </div> */}
        <div className={style.stepsContentOuter}>
          {renderStepBody()}
        </div>
      </ContentModal>

      <ProposalFormSignModal
        show={showProposalSignModal}
        handleClose={() => setShowProposalSignModal(false)}
        companyId={companyId}
        pdfUrl={proposalPdfUrl}
        onUpload={handleUploadSignedProposal}
        title={`Sign Your ${signableDocumentLabel} Online`}
        description={`Review your ${signableDocumentLabel} , add your signature, and confirm to proceed`}
      />

      <MandateSignModal
        show={showMandateSignModal}
        handleClose={() => setShowMandateSignModal(false)}
        companyId={companyId}
        onUpload={handleUploadSignedMandate}
      />

      <ContentModal
        show={showManualMandateSignModal}
        handleClose={() => setShowManualMandateSignModal(false)}
        title="Manually Sign Mandate Letter"
        isScroll={true}
      >
        <SignDocumentCard
          documentType={SINGED_DOCUMENT_TYPE.MANDATE_LETTER}
          hideStepsContainer={true}
          policyId={String(policyId || "")}
          showSuccessModal={false}
          onUploadSuccess={() => {
            setHasUploadedDocument(true);
            setShowManualMandateSignModal(false);
            openUploadSuccess({
              heading: "Mandate Letter Signed!",
              description:
                "Mandate Letter received! Your policy copy will be ready on your dashboard within 7-8 business days. You will get updates on email & WhatsApp.",
              nextStep: STEP.AWAIT_APPROVAL,
            });
          }}
        />
      </ContentModal>

      <ContentModal
        show={showManualProposalSignModal}
        handleClose={() => setShowManualProposalSignModal(false)}
        title={
          isQuoteAuthorization ? "Sign your Quote manually" : "Sign your Proposal manually"
        }
        isScroll={true}
      >
        <SignDocumentCard
          documentType={SINGED_DOCUMENT_TYPE.QUOTE}
          documentTypeLabel={signableDocumentLabel}
          hideStepsContainer={true}
          policyId={String(policyId || "")}
          downloadFileUrl={proposalPdfUrl || offlineProposalFileUrl}
          showSuccessModal={false}
          onUploadSuccess={() => {
            setHasUploadedDocument(true);
            setShowManualProposalSignModal(false);
            openUploadSuccess({
              heading: `${signableDocumentLabel} Signed Successfully!`,
              description: `Your signed ${signableDocumentLabel.toLowerCase()} is uploaded. Next step: Upload your signed Mandate Letter to get your policy copy.`,
              nextStep: STEP.AUTHORISE_MANDATE,
            });
          }}
        />
      </ContentModal>

      <SuccessModal
        show={uploadSuccessState.show}
        handleClose={handleUploadSuccessClose}
        heading={uploadSuccessState.heading}
        description={uploadSuccessState.description}
        isShield={true}
        footer={
          <ButtonItem
            title="Close"
            variante="secondary"
            size="medium"
            onClick={handleUploadSuccessClose}
            className="w-100"
          />
        }
      />
    </>
  );
}

const DesktopIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M3.33325 5.83333C3.33325 4.91286 4.07944 4.16667 4.99992 4.16667H14.9999C15.9204 4.16667 16.6666 4.91286 16.6666 5.83333V11.6667C16.6666 12.5871 15.9204 13.3333 14.9999 13.3333H4.99992C4.07944 13.3333 3.33325 12.5871 3.33325 11.6667V5.83333Z"
      stroke="currentColor"
      strokeWidth="1.5"
    />
    <path
      d="M7.5 16.6667H12.5"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <path
      d="M10 13.3333V16.6667"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

const DocumentIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g clip-path="url(#clip0_4476_96803)">
      <path d="M10 9.00001C10 9.13262 9.94732 9.2598 9.85355 9.35356C9.75978 9.44733 9.63261 9.50001 9.5 9.50001H5.5C5.36739 9.50001 5.24021 9.44733 5.14645 9.35356C5.05268 9.2598 5 9.13262 5 9.00001C5 8.8674 5.05268 8.74023 5.14645 8.64646C5.24021 8.55269 5.36739 8.50001 5.5 8.50001H9.5C9.63261 8.50001 9.75978 8.55269 9.85355 8.64646C9.94732 8.74023 10 8.8674 10 9.00001ZM8 10.5H5.5C5.36739 10.5 5.24021 10.5527 5.14645 10.6465C5.05268 10.7402 5 10.8674 5 11C5 11.1326 5.05268 11.2598 5.14645 11.3536C5.24021 11.4473 5.36739 11.5 5.5 11.5H8C8.13261 11.5 8.25978 11.4473 8.35355 11.3536C8.44732 11.2598 8.5 11.1326 8.5 11C8.5 10.8674 8.44732 10.7402 8.35355 10.6465C8.25978 10.5527 8.13261 10.5 8 10.5ZM12.5 7.24251V11.5C12.4992 12.1628 12.2356 12.7982 11.7669 13.2669C11.2982 13.7356 10.6628 13.9992 10 14H5C4.3372 13.9992 3.70178 13.7356 3.23311 13.2669C2.76444 12.7982 2.50079 12.1628 2.5 11.5V4.50001C2.50079 3.83721 2.76444 3.20179 3.23311 2.73312C3.70178 2.26445 4.3372 2.00081 5 2.00001H7.2575C7.71731 1.99883 8.17279 2.08881 8.59761 2.26474C9.02243 2.44068 9.40816 2.69908 9.7325 3.02501L11.4745 4.76801C11.8006 5.09213 12.0592 5.47774 12.2352 5.9025C12.4112 6.32726 12.5012 6.78272 12.5 7.24251ZM9.0255 3.73201C8.86814 3.57959 8.69147 3.44847 8.5 3.34201V5.50001C8.5 5.63262 8.55268 5.7598 8.64645 5.85356C8.74021 5.94733 8.86739 6.00001 9 6.00001H11.158C11.0515 5.80861 10.9202 5.63208 10.7675 5.47501L9.0255 3.73201ZM11.5 7.24251C11.5 7.16001 11.484 7.08101 11.4765 7.00001H9C8.60217 7.00001 8.22064 6.84198 7.93934 6.56067C7.65803 6.27937 7.5 5.89784 7.5 5.50001V3.02351C7.419 3.01601 7.3395 3.00001 7.2575 3.00001H5C4.60217 3.00001 4.22064 3.15805 3.93934 3.43935C3.65804 3.72066 3.5 4.10219 3.5 4.50001V11.5C3.5 11.8978 3.65804 12.2794 3.93934 12.5607C4.22064 12.842 4.60217 13 5 13H10C10.3978 13 10.7794 12.842 11.0607 12.5607C11.342 12.2794 11.5 11.8978 11.5 11.5V7.24251Z" fill="currentColor" />
    </g>
    <defs>
      <clipPath id="clip0_4476_96803">
        <rect width="12" height="12" fill="white" transform="translate(1.5 2)" />
      </clipPath>
    </defs>
  </svg>
);
