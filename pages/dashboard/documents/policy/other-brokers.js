import React, { useContext, useEffect, useMemo, useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import dayjs from "dayjs";

import dashboardStyle from "../../DashboardPage.module.css";
import DashboardHeader from "@/component/new-components/DashboardHeader";
import NavigationBar from "@/component/new-components/NavigationBar";
import PoliciesOverview from "@/component/new-components/PoliciesOverview";
import PoliciesContainer from "@/component/new-components/PoliciesContainer";
import ArrowLeft from "@/component/v3/Icons/ArrowLeft";
import PolicyDocumentsIcon from "../../components/Icons/PolicyDocumentsIcon";
import ContentModal from "@/component/new-components/ContentModal";
import ImageUpload from "@/component/v4/FormElements/ImageUpload";
import SelectDropdown from "@/component/v4/FormElements/SelectDropdown";
import ButtonItem from "@/component/v3/Button";
import SuccessIcon from "@/component/v3/Icons/SuccessIcon";
import StateContext from "@/StateContext";
import FloatInput from "@/component/v3/FormElements/FloatInput";
import { Form } from "react-bootstrap";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { TextField } from "@mui/material";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import {
  updateOtherBrokerPolicy,
  getOtherBrokerPolicies,
  uploadOtherBrokerPolicy,
} from "@/services/dashboardService";
import { downloadFile } from "@/services/dashboardService";
import {
  PERMISSION,
  hasDocumentPermissionForItem,
  popupOpenWithCheckingPermission,
} from "@/utils";
import {
  MIXPANEL_EVENTS,
  trackDashboardCta,
} from "@/utils/analytics/mixpanel";
import { toast } from "react-toastify";
import successStyles from "./OtherBrokersPage.module.css";

export default function PolicyDocumentsOtherBrokers() {
  const router = useRouter();
  const { businessSelectValue, currentClient, currentCompanyPermission } =
    useContext(StateContext);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showThankYouModal, setShowThankYouModal] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [policyDetails, setPolicyDetails] = useState(null);
  const [otherBrokerPolicies, setOtherBrokerPolicies] = useState([]);
  const [isListLoading, setIsListLoading] = useState(false);
  const [uploadCompanyId, setUploadCompanyId] = useState("");

  const resolvedClient = useMemo(() => {
    const sessionClient =
      typeof window !== "undefined"
        ? JSON.parse(sessionStorage.getItem("currentClient") || "null")
        : null;
    return currentClient?.id ? currentClient : sessionClient;
  }, [currentClient]);

  const companyOptions = useMemo(() => {
    const companies = Array.isArray(resolvedClient?.companies)
      ? resolvedClient.companies
      : [];

    return companies
      .filter((item) => item?.id)
      .map((item) => ({
        ...item,
        name: item?.role?.role
          ? `${item.companyName} (${item.role.role})`
          : item.companyName,
        value: String(item.id),
      }));
  }, [resolvedClient]);

  const selectedBusinessCompanyId =
    businessSelectValue?.value && String(businessSelectValue.value) !== "0"
      ? String(businessSelectValue.value)
      : "";

  const selectedCompanyId = useMemo(() => {
    if (selectedBusinessCompanyId) {
      return selectedBusinessCompanyId;
    }
    const companies = Array.isArray(resolvedClient?.companies)
      ? resolvedClient.companies
      : [];

    if (companies.length === 1 && companies[0]?.id) {
      return String(companies[0].id);
    }

    return "";
  }, [resolvedClient, selectedBusinessCompanyId]);

  const modalCompanyId =
    selectedBusinessCompanyId ||
    uploadCompanyId ||
    (companyOptions.length === 1 ? companyOptions[0]?.value : "");

  const stats = useMemo(() => {
    let total = 0;
    let expiringSoon = 0;
    let newDocs = 0;
    const now = dayjs();
    const expireSoonCutoff = now.add(60, "day");

    const isWithinLast7Days = (value) => {
      if (!value) return false;
      const parsed = dayjs(value);
      if (!parsed.isValid()) return false;
      const diffDays = now.diff(parsed, "day");
      return diffDays >= 0 && diffDays <= 7;
    };

    otherBrokerPolicies.forEach((policy) => {
      total += 1;
      if (isWithinLast7Days(policy?.createdAt)) {
        newDocs += 1;
      }

      const endDate = policy?.policyEndDate
        ? dayjs(policy.policyEndDate)
        : null;
      if (!endDate || !endDate.isValid()) return;

      if (!endDate.isBefore(now, "day")) {
        if (
          endDate.isBefore(expireSoonCutoff, "day") ||
          endDate.isSame(expireSoonCutoff, "day")
        ) {
          expiringSoon += 1;
        }
      }
    });

    return [
      { label: "New", value: newDocs },
      { label: "Total", value: total },
      { label: "Expiring Soon", value: expiringSoon },
    ];
  }, [otherBrokerPolicies]);

  const handleFileUpload = (files) => {
    const file = files?.[0];
    if (file) {
      setUploadedFile(file);
    }
  };

  const handleFileRemove = () => {
    setUploadedFile(null);
  };

  const handleOpenUploadModal = () => {
    trackDashboardCta(MIXPANEL_EVENTS.OTHER_BROKERS_UPLOAD_CTA_CLICKED, {
      user_id: resolvedClient?.id,
    });
    setUploadCompanyId(selectedBusinessCompanyId || "");
    setUploadedFile(null);
    setShowUploadModal(true);
  };

  const handleCloseUploadModal = () => {
    setShowUploadModal(false);
    setUploadedFile(null);
    setUploadCompanyId("");
  };

  const loadOtherBrokerPolicies = async (companyId) => {
    setIsListLoading(true);
    try {
      const data = await getOtherBrokerPolicies({ companyId });
      setOtherBrokerPolicies(Array.isArray(data) ? data : []);
    } catch (error) {
      setOtherBrokerPolicies([]);
    } finally {
      setIsListLoading(false);
    }
  };

  useEffect(() => {
    if (resolvedClient?.id) {
      trackDashboardCta(MIXPANEL_EVENTS.OTHER_BROKERS_POLICY_PAGE_VISITED, {
        user_id: resolvedClient.id,
      });
    }
    loadOtherBrokerPolicies(selectedCompanyId);
  }, [resolvedClient?.id, selectedCompanyId]);

  const handleContinueUpload = async () => {
    if (!uploadedFile) return;
    const companyId = modalCompanyId;
    if (!companyId) return;

    setIsUploading(true);
    try {
      const data = await uploadOtherBrokerPolicy({
        file: uploadedFile,
        companyId,
      });
      trackDashboardCta(MIXPANEL_EVENTS.OTHER_BROKERS_DOCUMENT_UPLOADED, {
        user_id: resolvedClient?.id,
        company_id: companyId,
      });

      setPolicyDetails({
        policyName: data?.policyName || "",
        policyNumber: data?.policyNumber || "",
        insurancePartner: data?.insurancePartner || "",
        premium: data?.premium ?? "",
        policyStartDate: data?.policyStartDate || "",
        policyEndDate: data?.policyEndDate || "",
        fileUrl: data?.fileUrl || "",
        enabled: data?.enabled ?? true,
        companyId: data?.companyId ?? companyId,
        id: data?.id,
      });
      setShowUploadModal(false);
      setShowReviewModal(true);
    } catch (error) {
      // Silently fail for now; can be wired to a toast later.
    } finally {
      setIsUploading(false);
    }
  };

  const handleReviewFieldChange = (event) => {
    const { name, value } = event.target;
    setPolicyDetails((prev) => ({ ...prev, [name]: value }));
  };

  const handleReviewDateChange = (value, field) => {
    const formatted = value ? dayjs(value).format("YYYY-MM-DD") : "";
    setPolicyDetails((prev) => ({ ...prev, [field]: formatted }));
  };

  const handleSavePolicyDetails = async () => {
    const requiredFields = [
      { key: "policyName", label: "Policy Name" },
      { key: "policyNumber", label: "Policy Number" },
      { key: "insurancePartner", label: "Insurance Partner" },
      { key: "premium", label: "Net Premium" },
      { key: "policyStartDate", label: "Policy Start Date" },
      { key: "policyEndDate", label: "Policy End Date" },
    ];

    const missingField = requiredFields.find((field) => {
      const value = policyDetails?.[field.key];
      return value === undefined || value === null || value === "";
    });

    if (missingField) {
      toast.error(`Please enter ${missingField.label}.`);
      return;
    }

    const startDate = dayjs(policyDetails.policyStartDate);
    const endDate = dayjs(policyDetails.policyEndDate);
    if (!startDate.isValid() || !endDate.isValid()) {
      toast.error("Please enter valid policy dates.");
      return;
    }
    if (endDate.isBefore(startDate, "day")) {
      toast.error("Policy End Date cannot be before Policy Start Date.");
      return;
    }

    if (!policyDetails?.id) return;
    setIsSaving(true);
    try {
      const details = {
        policyName: policyDetails.policyName,
        policyNumber: policyDetails.policyNumber,
        insurancePartner: policyDetails.insurancePartner,
        companyId: policyDetails.companyId,
        premium: Number(policyDetails.premium),
        policyStartDate: policyDetails.policyStartDate,
        policyEndDate: policyDetails.policyEndDate,
        fileUrl: policyDetails.fileUrl,
        enabled: policyDetails.enabled,
      };
      trackDashboardCta(MIXPANEL_EVENTS.OTHER_BROKERS_SUBMISSION, {
        user_id: resolvedClient?.id,
        details,
      });
      const res = await updateOtherBrokerPolicy({
        id: policyDetails.id,
        payload: details,
      });
      trackDashboardCta(MIXPANEL_EVENTS.OTHER_BROKERS_SUBMISSION_SUCCESS, {
        user_id: resolvedClient?.id,
        response_id: res?.id || res?.data?.id || policyDetails.id,
      });

      setShowReviewModal(false);
      setShowThankYouModal(true);
      loadOtherBrokerPolicies(selectedCompanyId);
    } catch (error) {
      // Silently fail for now; can be wired to a toast later.
    } finally {
      setIsSaving(false);
    }
  };

  const handleViewPolicyCopy = async () => {
    const fileUrl = policyDetails?.fileUrl;
    if (
      !fileUrl ||
      !hasDocumentPermissionForItem({
        currentClient: resolvedClient,
        currentCompanyPermission,
        item: {
          companyId: policyDetails?.companyId,
        },
        permissionKey: PERMISSION.READ_OLD_POLICIES_FILE,
      })
    ) {
      return;
    }

    try {
      const res = await downloadFile(fileUrl);
      popupOpenWithCheckingPermission(
        res?.imageUrl || fileUrl,
        "_blank",
        "noopener,noreferrer",
      );
    } catch (error) {
      window.open(fileUrl, "_blank", "noopener,noreferrer");
    }
  };

  const mappedPolicies = useMemo(() => {
    return otherBrokerPolicies
      .map((item) => ({
        id: item?.id,
        companyId:
          item?.companyId ||
          item?.company_id ||
          item?.company?.id ||
          item?.company?.companyId ||
          item?.company?.company_id ||
          item?.companyDetails?.id ||
          item?.companyDetails?.companyId ||
          item?.companyDetails?.company_id ||
          null,
        policyCopy: item?.fileUrl,
        policyStartDate: item?.policyStartDate,
        policyEndDate: item?.policyEndDate,
        policyCopyUploadDate: item?.createdAt,
        internalPolicyNumber: item?.policyNumber,
        insurerPolicyNumber: item?.policyNumber,
        companyName:
          item?.companyName ||
          item?.company?.companyName ||
          item?.companyDetails?.companyName ||
          "-",
        premium: item?.premium ?? 0,
        limitOfLiability: item?.sumInsured ?? 0,
        totalSumInsured: item?.sumInsured ?? 0,
        insurer_data: {
          name: item?.insurancePartner,
        },
        product_data: {
          name: item?.policyName,
        },
      }))
      .filter((item) =>
        hasDocumentPermissionForItem({
          currentClient: resolvedClient,
          currentCompanyPermission,
          item,
          permissionKey: PERMISSION.READ_OLD_POLICIES_FILE,
        }),
      );
  }, [currentCompanyPermission, otherBrokerPolicies, resolvedClient]);

  const handleDownloadOtherBrokerPolicy = (policy) => {
    const fileUrl = policy?.policyCopy;
    if (
      !fileUrl ||
      !hasDocumentPermissionForItem({
        currentClient: resolvedClient,
        currentCompanyPermission,
        item: policy,
        permissionKey: PERMISSION.READ_OLD_POLICIES_FILE,
      })
    ) {
      return;
    }
    downloadFile(fileUrl).then((res) => {
      trackDashboardCta(MIXPANEL_EVENTS.DOWNLOAD_DOCUMENTS_CTA_CLICKED, {
        user_id: resolvedClient?.id,
        policy_id: policy?.id,
        "page url": router.asPath || router.pathname,
        document_type: "Other Broker Policy",
      });
      popupOpenWithCheckingPermission(res.imageUrl);
    });
  };

  return (
    <>
      <Head>
        <title>Policy Documents | Other Brokers | BimaKavach</title>
        <meta name="description" content="" />
        <meta name="robots" content="noindex" />
      </Head>
      <main className={dashboardStyle.dashboardPage}>
        <DashboardHeader />
        <NavigationBar />
        <PoliciesOverview
          icon={<PolicyDocumentsIcon />}
          title="Policy Documents (Other Brokers)"
          description="Documents for policies issued by other brokers. Stored here for easy reference."
          breadcrumbLabel="DOCUMENTS"
          metrics={stats}
          backAction={{
            onClick: () => router.back(),
            icon: <ArrowLeft />,
            ariaLabel: "Back to policy documents",
          }}
          actions={[
            {
              label: "Upload a Policy Now",
              onClick: handleOpenUploadModal,
            },
            {
              label: "Talk to an Expert",
              variant: "outline",
              modalType: "contact-support",
            },
          ]}
        />

        <PoliciesContainer
          items={mappedPolicies}
          isLoading={isListLoading}
          actionLabel="Download"
          onAction={handleDownloadOtherBrokerPolicy}
          showPolicyCopyDownload={false}
          hideSumInsured={true}
          getPolicyStatusOverride={(policy) => {
            const now = dayjs();
            const endDate = policy?.policyEndDate
              ? dayjs(policy.policyEndDate)
              : null;
            if (!endDate || !endDate.isValid()) {
              return "Pending Info";
            }
            if (endDate && endDate.isValid() && endDate.isBefore(now, "day")) {
              return "Expired";
            }
            if (endDate && endDate.isValid()) {
              const expireSoonStart = endDate.subtract(60, "day");
              const inExpireWindow =
                (now.isAfter(expireSoonStart, "day") ||
                  now.isSame(expireSoonStart, "day")) &&
                (now.isBefore(endDate, "day") || now.isSame(endDate, "day"));
              if (inExpireWindow) {
                return "Expiring Soon";
              }
            }
            return "Active";
          }}
        />

        <ContentModal
          show={showUploadModal}
          handleClose={handleCloseUploadModal}
          title=" Upload Your External Policy"
          description="Add policies from other brokers to view and manage them in one place"
          size="lg"
        >
          <div>
            {!selectedBusinessCompanyId && companyOptions.length > 1 ? (
              <div className="mb-4">
                <SelectDropdown
                legacyFloat
                  name="uploadCompanyId"
                  label="Business Name"
                  placeholder="Select business name"
                  options={companyOptions}
                  value={uploadCompanyId}
                  onChange={(value) => setUploadCompanyId(String(value || ""))}
                  required
                />
              </div>
            ) : null}
            <p className="font14-b text-secondary mb-2">
              Policy Document*
            </p>
            <p className="font12-m text-secondaryLight mb-3">
              Upload your policy document from your broker or agent in PDF format
            </p>
            <ImageUpload
              label="your policy document"
              fileName={uploadedFile?.name}
              onUpload={handleFileUpload}
              onRemove={handleFileRemove}
              validExtensions={[".pdf"]}
            />
            <div className="mt-4 d-flex justify-content-end">
              <ButtonItem
                title="Save & Continue"
                variante="orange"
                size="medium"
                onClick={handleContinueUpload}
                loading={isUploading}
                disabled={!uploadedFile || !modalCompanyId}
              />
            </div>
          </div>
        </ContentModal>

        <ContentModal
          show={showReviewModal}
          handleClose={() => setShowReviewModal(false)}
          title="Review Policy Details"
          description="Please review the details below and fill in anything missing or incorrect"
          size="lg"
        >
          <div className="row g-3">
            {policyDetails?.fileUrl ? (
              <div className="col-12">
                <p className="font14-b text-secondary mb-2">Policy Copy</p>
                <button
                  type="button"
                  onClick={handleViewPolicyCopy}
                  disabled={
                    !hasDocumentPermissionForItem({
                      currentClient: resolvedClient,
                      currentCompanyPermission,
                      item: {
                        companyId: policyDetails?.companyId,
                      },
                      permissionKey: PERMISSION.READ_OLD_POLICIES_FILE,
                    })
                  }
                  className="d-inline-flex align-items-center gap-2 border-0 bg-transparent p-0 text-decoration-none"
                >
                  <i className="text-primary">
                    <PolicyCopyFileIcon />
                  </i>
                  <span className="font14-m text-secondary">Uploaded document</span>
                  <span className="font14-b text-blue text-decoration-underline">
                    View
                  </span>
                </button>
              </div>
            ) : null}
            <div className="col-12 col-md-6">
              <FloatInput
              legacyFloat
                label="Policy name"
                name="policyName"
                type="text"
                required
                value={policyDetails?.policyName || ""}
                onChange={handleReviewFieldChange}
                customClass="mb-0"
              />
            </div>
            <div className="col-12 col-md-6">
              <FloatInput
              legacyFloat
                label="Policy number"
                name="policyNumber"
                type="text"
                required
                value={policyDetails?.policyNumber || ""}
                onChange={handleReviewFieldChange}
                customClass="mb-0"
              />
            </div>
            <div className="col-12 col-md-6">
              <FloatInput
              legacyFloat
                label="Insurance Partner"
                name="insurancePartner"
                type="text"
                required
                value={policyDetails?.insurancePartner || ""}
                onChange={handleReviewFieldChange}
                customClass="mb-0"
              />
            </div>
            <div className="col-12 col-md-6">
              <FloatInput
              legacyFloat
                label="Premium (₹)"
                name="premium"
                type="number"
                required
                value={policyDetails?.premium ?? ""}
                onChange={handleReviewFieldChange}
                customClass="mb-0"
              />
            </div>
            <div className="col-12 col-md-6">
              <Form.Group className="dateFormGroup">
                <LocalizationProvider
                  dateAdapter={AdapterDayjs}
                  adapterLocale="en-gb"
                >
                  <DatePicker
                    label={
                      <>
                        Policy start date <span className="text-red">*</span>
                      </>
                    }
                    value={
                      policyDetails?.policyStartDate
                        ? dayjs(policyDetails.policyStartDate)
                        : null
                    }
                    onChange={(value) =>
                      handleReviewDateChange(value, "policyStartDate")
                    }
                    format="DD/MM/YYYY"
                    required={true}
                    renderInput={(params) => (
                      <TextField {...params} fullWidth />
                    )}
                    DialogProps={{ sx: { zIndex: 9999999 } }}
                    PopperProps={{ style: { zIndex: 9999999 } }}
                  />
                </LocalizationProvider>
              </Form.Group>
            </div>
            <div className="col-12 col-md-6">
              <Form.Group className="dateFormGroup">
                <LocalizationProvider
                  dateAdapter={AdapterDayjs}
                  adapterLocale="en-gb"
                >
                  <DatePicker
                    label={
                      <>
                        Policy end date <span className="text-red">*</span>
                      </>
                    }
                    value={
                      policyDetails?.policyEndDate
                        ? dayjs(policyDetails.policyEndDate)
                        : null
                    }
                    onChange={(value) =>
                      handleReviewDateChange(value, "policyEndDate")
                    }
                    format="DD/MM/YYYY"
                    required={true}
                    renderInput={(params) => (
                      <TextField {...params} fullWidth />
                    )}
                    DialogProps={{ sx: { zIndex: 9999999 } }}
                    PopperProps={{ style: { zIndex: 9999999 } }}
                  />
                </LocalizationProvider>
              </Form.Group>
            </div>
            <div className="col-12">
              <FloatInput
              legacyFloat
                label="Remarks"
                name="remarks"
                value={policyDetails?.remarks || ""}
                onChange={handleReviewFieldChange}
                required={false}
                as="textarea"
                tooltip="Add any notes"
                customClass="mb-0"
              />
            </div>
            <div className="col-12 mt-2 d-flex justify-content-end gap-2">
              <ButtonItem
                title="Save & Continue"
                variante="orange"
                size="medium"
                onClick={handleSavePolicyDetails}
                loading={isSaving}
              />
            </div>
          </div>
        </ContentModal>

        <ContentModal
          show={showThankYouModal}
          handleClose={() => setShowThankYouModal(false)}
          title="Thanks for sharing your policy details!"
          size="lg"
        >
          <div className={successStyles.successPanel}>
            <div className={successStyles.successHero}>
              <div className={successStyles.successIconWrap}>
                <span className={successStyles.successIconRing}></span>
                  <SuccessIcon />
              </div>

              <div className={successStyles.successCopy}>
                <h4 className="font24-b text-secondary mb-0">
                  Your policy details have been saved successfully.
                </h4>
                <p className="font16-m text-secondaryLight mb-0">
                  Access and manage them anytime from your dashboard.
                </p>
              </div>
            </div>
            <div className={successStyles.successFooter}>
              <ButtonItem
                title="Go to Dashboard"
                variante="orange"
                size="medium"
                onClick={() => setShowThankYouModal(false)}
              />
            </div>
          </div>
        </ContentModal>
      </main>
    </>
  );
}

const PolicyCopyFileIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-6z"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M14 2v6h5"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
