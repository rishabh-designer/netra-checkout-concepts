import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import dayjs from "dayjs";
import { toast } from "react-toastify";

import dashboardStyle from "./DashboardPage.module.css";
import styles from "./PolicyDetails.module.css";
import ActionsCard from "@/component/new-components/PolicyDetails/ActionsCard";
import CoverageDetailsCard from "@/component/new-components/PolicyDetails/CoverageDetailsCard";
import DocumentVaultCard from "@/component/new-components/PolicyDetails/DocumentVaultCard";
import HeaderCard from "@/component/new-components/PolicyDetails/HeaderCard";
import PolicyActivityCard from "@/component/new-components/PolicyDetails/PolicyActivityCard";
import PolicyExtraInfoCard from "@/component/new-components/PolicyDetails/PolicyExtraInfoCard";
import ProposalAuthorizationModal from "@/component/new-components/PolicyDetails/ProposalAuthorizationModal";

import DashboardHeader from "@/component/new-components/DashboardHeader";
import NavigationBar from "@/component/new-components/NavigationBar";
import DashboardPermissionGate from "@/component/auth/DashboardPermissionGate";

import StateContext from "@/StateContext";
import DashboardContext from "@/ContextAPI/DashboardContext";
import {
  getPolicyDetails,
  downloadFile,
  getPolicyWordings,
  downloadMarineDeclarationTemplate,
  getMyNotifications,
  getPolicyRequestByUserId,
  getPolicyClaimByUserId,
  createSupportActionEvent,
} from "@/services/dashboardService";
import { getPolicyDashboardCoverage } from "@/services/coverageService";
import {
  getStatus,
  getEffectivePolicyEndDate,
  NEXT_IMAGE_BASE_URL,
  numberWithCommas,
  popupOpenWithCheckingPermission,
  hasPermission,
  hasDocumentPermissionForItem,
  PERMISSION,
  PF_STATUS,
  resolveDocumentReadPermission,
  SINGED_DOCUMENT_TYPE,
} from "@/utils";
import { readToken, updateUserMandateLatter } from "@/services/clientService";
import RequestChangesIcon from "./components/Icons/RequestChangesIcon";
import RaiseClaimIcon from "./components/Icons/RaiseClaimIcon";
import ContactSupportIcon from "./components/Icons/ContactSupportIcon";
import LocationManagerIcon from "./components/Icons/LocationManagerIcon";
import MarineDeclarationIcon from "./components/Icons/RequestChangesIcon";
import ArrowRight from "@/component/v3/Icons/ArrowRight";
import ContentModal from "@/component/new-components/ContentModal";
import modalStyles from "@/component/new-components/ContentModal/style.module.css";
import MandateSignModal from "@/component/new-components/PolicyDetails/MandateSignModal";
import authorizationStyles from "@/component/new-components/PolicyDetails/ProposalAuthorizationModal/style.module.css";
import MarineDeclarationModal from "@/component/new-components/PolicyDetails/MarineDeclarationModal";
import LocationManagerModal from "@/component/new-components/PolicyDetails/LocationManagerModal";
import MarineDeclarationTableModal from "@/component/new-components/PolicyDetails/MarineDeclarationTableModal";
import SpinnerLoader from "@/component/v4/FormElements/SpinnerLoader";
import SignDocumentCard from "@/component/v3/BIDashboard/QuoteMandateElements/SignDocumentCard";
import SupportContactModal from "@/component/new-components/SupportContactModal";
import FileNewClaimModal from "@/component/new-components/FileNewClaimModal";
import FileNewRequestModal from "@/component/new-components/FileNewRequestModal";
import {
  MIXPANEL_EVENTS,
  trackContactSupportClicked,
  trackDashboardCta,
  trackDownloadPolicyDocument,
  trackPolicyDetailsVisited,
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

const PolicyDetails = () => {
  const router = useRouter();
  const { policyId } = router.query;
  const {
    currentClient,
    setCurrentClient,
    setCurrentClientId,
    businessSelectValue,
    currentCompanyPermission,
    setProposalFormFinalRes,
  } = useContext(StateContext);
  const { userPolicyList, fetchUserPolicy } = useContext(DashboardContext);
  const canAccessPage =
    hasPermission(currentCompanyPermission, PERMISSION.POLICIES_PAGE) &&
    hasPermission(currentCompanyPermission, PERMISSION.READ_POLICY);

  const [policyDetails, setPolicyDetails] = useState(null);
  const [isDetailsLoading, setIsDetailsLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [coverageDetails, setCoverageDetails] = useState([]);
  const [isCoverageLoading, setIsCoverageLoading] = useState(false);
  const [wordingsUrl, setWordingsUrl] = useState("");
  const [isWordingsLoading, setIsWordingsLoading] = useState(false);
  const [isDocumentModalOpen, setIsDocumentModalOpen] = useState(false);
  const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);
  const [isClaimModalOpen, setIsClaimModalOpen] = useState(false);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [isLocationManagerOpen, setIsLocationManagerOpen] = useState(false);
  const [isMarineDeclarationOpen, setIsMarineDeclarationOpen] = useState(false);
  const [isMarineDeclarationUploadOpen, setIsMarineDeclarationUploadOpen] =
    useState(false);
  const [activeDeclarationRow, setActiveDeclarationRow] = useState(null);
  const [isMarineTemplateLoading, setIsMarineTemplateLoading] = useState(false);
  const [isMandateAuthorizeModalOpen, setIsMandateAuthorizeModalOpen] =
    useState(false);
  const [isMandateSignModalOpen, setIsMandateSignModalOpen] = useState(false);
  const [showManualMandateSignModal, setShowManualMandateSignModal] =
    useState(false);
  const [showAuthorizationFlowModal, setShowAuthorizationFlowModal] =
    useState(false);
  const [authorizationMode, setAuthorizationMode] = useState("authorization");
  const [authorizationPolicyId, setAuthorizationPolicyId] = useState(null);
  const [authorizationCompanyId, setAuthorizationCompanyId] = useState(null);
  const [authorizationProposalPdfUrl, setAuthorizationProposalPdfUrl] =
    useState("");
  const [authorizationProposalBaseParams, setAuthorizationProposalBaseParams] =
    useState("");
  const [policyActivities, setPolicyActivities] = useState([]);

  const getPolicyCompanyId = useCallback(
    (policy) =>
      policy?.companyDetails?.company_id ??
      policy?.companyDetails?.companyId ??
      policy?.companyDetails?.id ??
      policy?.company_id ??
      policy?.companyId ??
      policy?.company?.id,
    [],
  );

  const policyCompanyPermission = useMemo(() => {
    const companies = Array.isArray(currentClient?.companies)
      ? currentClient.companies
      : [];
    const companyId = getPolicyCompanyId(policyDetails);

    return (
      companies.find((company) => String(company?.id) === String(companyId ?? "")) ||
      currentCompanyPermission
    );
  }, [currentClient?.companies, currentCompanyPermission, getPolicyCompanyId, policyDetails]);

  const canWriteClaimForPolicy = useMemo(
    () => hasPermission(policyCompanyPermission, PERMISSION.WRITE_CLAIM),
    [policyCompanyPermission],
  );

  const canWriteRequestForPolicy = useMemo(
    () => hasPermission(policyCompanyPermission, PERMISSION.WRITE_REQUEST),
    [policyCompanyPermission],
  );

  const policyActionablePolicies = useMemo(
    () =>
      policyDetails?.id
        ? [
            {
              ...policyDetails,
              product_data: {
                ...(policyDetails?.product_data || {}),
                id:
                  policyDetails?.product_data?.id ||
                  policyDetails?.product_data?.product?.id ||
                  policyDetails?.product,
              },
              companyName:
                policyDetails?.companyName ||
                policyDetails?.companyDetails?.companyName ||
                "-",
            },
          ]
        : [],
    [policyDetails],
  );

  const fetchCoverageDetails = async (details) => {
    const productId = details?.product_data?.product?.id || details?.product;

    if (!productId) {
      setCoverageDetails([]);
      return;
    }

    setIsCoverageLoading(true);
    try {
      const data = await getPolicyDashboardCoverage({ productId });
      const items = Array.isArray(data)
        ? data
        : Array.isArray(data?.data)
          ? data.data
          : [];
      setCoverageDetails(items);
    } catch (e) {
      console.log(">>>>>>>>e", e);
      setCoverageDetails([]);
    } finally {
      setIsCoverageLoading(false);
    }
  };

  useEffect(() => {
    if (!canAccessPage) return;
    const client = JSON.parse(
      sessionStorage.getItem("currentClient") || "null",
    );
    if (client && readToken()) {
      setCurrentClient(client);
      setCurrentClientId(client.id);
      if (userPolicyList.length === 0) {
        fetchUserPolicy(client.id, "0");
      }
    } else {
      router.push("/dashboard/login");
    }
  }, [canAccessPage]);

  useEffect(() => {
    if (!canAccessPage) return;
    if (!policyId) return;
    setIsDetailsLoading(true);
    getPolicyDetails({ policyId })
      .then((res) => res.json())
      .then((data) => {
        console.log({ data });
        setWordingsUrl(data.policy_wording || "");
        setPolicyDetails(data);
        trackPolicyDetailsVisited({
          user_id: currentClient?.id,
          policy_id: data?.id || policyId,
          ...getPolicyAnalyticsProperties(data),
        });
        fetchCoverageDetails(data);
      })
      .catch(() => {
        setPolicyDetails(null);
      })
      .finally(() => {
        setIsDetailsLoading(false);
      });
  }, [canAccessPage, currentClient?.id, policyId]);

  const refreshPolicyDetails = useCallback(async () => {
    if (!canAccessPage) return;
    if (!policyId) return;
    try {
      const refreshed = await getPolicyDetails({ policyId });
      if (refreshed?.status === 200) {
        const data = await refreshed.json();
        setWordingsUrl(data.policy_wording || "");
        setPolicyDetails(data);
        fetchCoverageDetails(data);
      }
    } catch (error) {
      console.error("Failed to refresh policy details", error);
    }
  }, [canAccessPage, policyId]);

  const trackSupportAction = useCallback(
    async ({
      actionType,
      actionSource,
      scheduledDate = null,
      scheduledTimeSlot = null,
      metaJson = null,
    }) => {
      try {
        await createSupportActionEvent({
          actionType,
          actionSource,
          page: router.pathname,
          policyId: Number(policyId),
          companyId:
            policyDetails?.companyDetails?.id ||
            policyDetails?.companyDetails?.companyId ||
            policyDetails?.companyDetails?.company_id ||
            null,
          scheduledDate,
          scheduledTimeSlot,
          metaJson,
        });
      } catch (error) {
        console.error("Failed to track support action", error);
      }
    },
    [policyDetails, policyId, router.pathname],
  );

  useEffect(() => {
    if (!canAccessPage) {
      setPolicyActivities([]);
      return;
    }
    const parsedPolicyId = Number(policyId);
    if (!parsedPolicyId) {
      setPolicyActivities([]);
      return;
    }

    let mounted = true;
    const client =
      typeof window !== "undefined"
        ? JSON.parse(sessionStorage.getItem("currentClient") || "null")
        : null;

    const isPolicyNotification = (notification, id) => {
      const event = notification?.event || {};
      const entityId = String(event?.entityId || "").trim();
      const redirectUrl = String(event?.redirectUrl || "");

      if (entityId) {
        if (entityId === String(id)) return true;
        if (entityId.startsWith(`${id}:`)) return true;
      }

      if (!redirectUrl) return false;
      const queryStart = redirectUrl.indexOf("?");
      if (queryStart === -1) return false;
      const queryString = redirectUrl.slice(queryStart + 1);
      const params = new URLSearchParams(queryString);
      return String(params.get("policyId") || "") === String(id);
    };

    const getClaimActivityStatus = (claim) => {
      const status = String(claim?.status || "")
        .trim()
        .toLowerCase();
      if (status.includes("draft")) return "Draft";
      if (status.includes("approved")) return "Approved";
      if (status.includes("completed") || status.includes("settled")) {
        return "Claim Settled";
      }
      if (status.includes("rejected")) return "Rejected";
      if (status.includes("info required")) return "Info Required";
      if (status.includes("payment processing")) return "Payment Processing";
      return "In Progress";
    };

    const getRequestActivityStatus = (request) => {
      const status = String(request?.status || "")
        .trim()
        .toLowerCase();
      if (status.includes("draft")) return "Draft";
      if (status.includes("approved")) return "Approved";
      if (status.includes("completed") || status.includes("settled")) {
        return "Completed";
      }
      if (status.includes("rejected")) return "Rejected";
      if (status.includes("info required")) return "Info Required";
      if (status.includes("payment processing")) return "Payment Processing";
      return "In Progress";
    };

    (async () => {
      try {
        const [notificationRows, claimRows, requestRows] = await Promise.all([
          getMyNotifications(),
          client?.id
            ? getPolicyClaimByUserId({
                userId: client.id,
                companyId: "0",
              })
            : Promise.resolve([]),
          client?.id
            ? getPolicyRequestByUserId({
                userId: client.id,
                companyId: "0",
              })
            : Promise.resolve([]),
        ]);
        if (!mounted) return;

        const notificationActivities = (
          Array.isArray(notificationRows) ? notificationRows : []
        )
          .filter((row) => isPolicyNotification(row, parsedPolicyId))
          .map((row, index) => {
            const eventDate = row?.event?.createdAt || row?.createdAt;
            const eventType =
              row?.event?.eventType ||
              row?.event?.module ||
              (row?.isRead ? "Viewed" : "New");
            const message = row?.event?.message || "Policy activity update";
            return {
              id: row?.id || row?.eventId || `policy-activity-${index}`,
              title: row?.event?.title || "Policy Activity",
              status: eventType,
              meta: `${dayjs(eventDate).format("DD MMM, YYYY")} • ${message}`,
              sortTime: new Date(eventDate || 0).getTime(),
            };
          });

        const claimActivities = (Array.isArray(claimRows) ? claimRows : [])
          .filter(
            (claim) =>
              Number(claim?.policy?.id || claim?.policyId) === parsedPolicyId,
          )
          .filter((claim) => claim?.raisedByClient !== false)
          .map((claim, index) => {
            const claimDate =
              claim?.updatedAt ||
              claim?.createdAt ||
              claim?.submittedAt ||
              claim?.submissionDate ||
              claim?.date;
            const claimStatus = getClaimActivityStatus(claim);
            const claimReference =
              claim?.claimNumber ||
              claim?.claim_number ||
              claim?.claimId ||
              claim?.claim_form_uuid ||
              claim?.id ||
              `claim-${index + 1}`;

            return {
              id: `claim-activity-${claim?.id || claim?.claim_form_uuid || index}`,
              title: "Claim Activity",
              status: claimStatus,
              meta: `${dayjs(claimDate).format("DD MMM, YYYY")} • Claim ${claimReference}`,
              sortTime: new Date(claimDate || 0).getTime(),
            };
          });

        const requestActivities = (
          Array.isArray(requestRows) ? requestRows : []
        )
          .filter(
            (request) =>
              Number(request?.policy?.id || request?.policyId) ===
              parsedPolicyId,
          )
          .filter((request) => request?.raisedByClient !== false)
          .map((request, index) => {
            const requestDate =
              request?.updatedAt ||
              request?.createdAt ||
              request?.submittedAt ||
              request?.submissionDate ||
              request?.date;
            const requestStatus = getRequestActivityStatus(request);
            const requestReference =
              request?.requestNumber ||
              request?.request_number ||
              request?.requestId ||
              request?.formUuid ||
              request?.form_uuid ||
              request?.id ||
              `request-${index + 1}`;
            const requestTypeLabel =
              request?.requestType?.name ||
              request?.requestType?.label ||
              request?.requestType ||
              "Request";

            return {
              id: `request-activity-${request?.id || request?.form_uuid || index}`,
              title: `${requestTypeLabel} Request`,
              status: requestStatus,
              meta: `${dayjs(requestDate).format("DD MMM, YYYY")} • Request ${requestReference}`,
              sortTime: new Date(requestDate || 0).getTime(),
            };
          });

        const mergedActivities = [
          ...notificationActivities,
          ...claimActivities,
          ...requestActivities,
        ]
          .sort((a, b) => (b.sortTime || 0) - (a.sortTime || 0))
          .map(({ sortTime, ...item }) => item);

        setPolicyActivities(mergedActivities);
      } catch {
        if (!mounted) return;
        setPolicyActivities([]);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [canAccessPage, policyId]);

  const policyMeta = useMemo(() => {
    if (!policyDetails) return null;

    const statusType = getStatus(policyDetails);
    const effectivePolicyEndDate = getEffectivePolicyEndDate(policyDetails);
    const isExpired = Boolean(
      effectivePolicyEndDate?.isBefore(dayjs(), "day"),
    );
    const isPendingAction = statusType === "pending";
    const canReadPolicyCopy = hasDocumentPermissionForItem({
      currentClient,
      currentCompanyPermission,
      item: policyDetails,
      permissionKey: PERMISSION.READ_POLICY_FILE,
    });
    const hasPolicyCopy = Boolean(policyDetails?.policyCopy) && canReadPolicyCopy;

    const productGroup =
      policyDetails?.product_data?.product?.productGroup?.name;
    const isLiability = productGroup === "Liability Insurance";
    const productConfig = policyDetails?.product_data?.product;
    const isRenewable = productConfig?.is_renewable === true;
    const policyEndDate = policyDetails?.policyEndDate
      ? dayjs(policyDetails.policyEndDate)
      : null;
    const renewalWindowStart =
      policyEndDate && policyEndDate.isValid()
        ? policyEndDate.subtract(60, "day")
        : null;
    const isRenewalWindowOpen = Boolean(
      isRenewable &&
      renewalWindowStart &&
      policyEndDate &&
      renewalWindowStart.isValid() &&
      policyEndDate.isValid() &&
      dayjs().isAfter(renewalWindowStart, "day") &&
      (dayjs().isBefore(policyEndDate, "day") ||
        dayjs().isSame(policyEndDate, "day")),
    );
    const showMarineDeclaration =
      productConfig?.is_declarations_exist !== false;
    const showLocationManager =
      productConfig?.is_location_manager_exist !== false;

    return {
      statusType,
      isExpired,
      isPendingAction,
      hasPolicyCopy,
      canReadPolicyCopy,
      isLiability,
      isRenewable,
      isRenewalWindowOpen,
      sumInsuredLabel: isLiability ? "Limit of liability" : "Sum Insured",
      sumInsuredValue:
        policyDetails?.limitOfLiability || policyDetails?.totalSumInsured,
      showMarineDeclaration,
      showLocationManager,
    };
  }, [currentClient, currentCompanyPermission, policyDetails]);

  const canRequestChangesForPolicy =
    canWriteRequestForPolicy && !policyMeta?.isExpired;
  const canRaiseClaimForPolicy =
    canWriteClaimForPolicy && !policyMeta?.isExpired;

  const handleDownloadPolicyCopy = async () => {
    if (!policyMeta?.hasPolicyCopy || !policyDetails?.policyCopy) return;

    setIsDownloading(true);
    try {
      trackDownloadPolicyDocument({
        user_id: currentClient?.id,
        policy_id: policyDetails?.id || policyId,
        policy_copy_url: policyDetails.policyCopy,
        ...getPolicyAnalyticsProperties(policyDetails),
      });
      const res = await downloadFile(policyDetails.policyCopy);
      popupOpenWithCheckingPermission(res.imageUrl);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleDownloadUrl = async (url) => {
    if (!url) return;
    const res = await downloadFile(url);
    popupOpenWithCheckingPermission(res.imageUrl);
  };

  const handleDownloadMarineDeclarationTemplate = async () => {
    const policyIdentifier = policyDetails?.id || policyId;
    if (!policyIdentifier) return;
    setIsMarineTemplateLoading(true);
    try {
      const res = await downloadMarineDeclarationTemplate({
        policyId: policyIdentifier,
      });
      const templateUrl = res?.fileUrl;
      if (!templateUrl) return;
      const downloadRes = await downloadFile(templateUrl);
      const presignedUrl = downloadRes?.imageUrl;
      trackDashboardCta(MIXPANEL_EVENTS.MARINE_DECLARATION_TEMPLATE_DOWNLOADED, {
        user_id: currentClient?.id,
        policy_id: policyIdentifier,
        ...getPolicyAnalyticsProperties(policyDetails),
      });
      popupOpenWithCheckingPermission(presignedUrl);
    } catch (err) {
      console.error("Failed to download declaration template", err);
    } finally {
      setIsMarineTemplateLoading(false);
    }
  };

  const handleDownloadPolicyWordings = async () => {
    if (!wordingsUrl) return;
    setIsDownloading(true);
    try {
      downloadFile(wordingsUrl).then((res) =>
        popupOpenWithCheckingPermission(res.imageUrl, "_blank"),
      );
    } finally {
      setIsDownloading(false);
    }
  };

  const closeMandateSignModal = useCallback(() => {
    setIsMandateSignModalOpen(false);
  }, []);

  const handleUploadSignedDocument = useCallback(
    async (blob) => {
      if (!policyId) {
        throw new Error("Missing policyId");
      }

      const signedFile = new File([blob], "signed-mandate-letter.pdf", {
        type: "application/pdf",
      });

      const formData = new FormData();
      formData.append("file", signedFile);
      formData.append("policyId", policyId);

      trackDashboardCta(MIXPANEL_EVENTS.SIGN_MANDATE_ESIGN_SUBMITTED, {
        user_id: currentClient?.id,
        policy_id: policyId,
        ...getPolicyAnalyticsProperties(policyDetails),
      });

      const res = await updateUserMandateLatter(formData);
      if (!res) {
        throw new Error("Upload failed");
      }

      trackDashboardCta(MIXPANEL_EVENTS.SIGN_MANDATE_ESIGN_SUCCESS, {
        user_id: currentClient?.id,
        policy_id: policyId,
        ...getPolicyAnalyticsProperties(policyDetails),
      });

      closeMandateSignModal();

      await refreshPolicyDetails();

      return res;
    },
    [
      closeMandateSignModal,
      currentClient?.id,
      policyDetails,
      policyId,
      refreshPolicyDetails,
    ],
  );

  const hasSignedProposal = useCallback(
    (policy) =>
      policy?.proposal_form_details?.status === PF_STATUS.SIGNED &&
      Boolean(policy?.proposalForm),
    [],
  );

  const handleProposalAction = useCallback(async () => {
    const policy = policyDetails;
    if (!policy) return;
    const proposalStatus = policy?.proposal_form_details?.status;
    const productId =
      policy?.subProductId ||
      policy?.product_data?.product?.id ||
      policy?.product_data?.id ||
      policy?.product;

    if (!productId) {
      toast.error("Product details are missing for this policy.");
      return;
    }

    const baseParams = `policyId=${policy.id}&companyName=${policy?.companyDetails?.companyName}&insurerId=${policy?.insurer_data?.id}&productId=${productId}&companyId=${policy?.companyDetails?.id}`;

    setAuthorizationPolicyId(policy?.id || null);
    setAuthorizationCompanyId(
      policy?.companyDetails?.id || policy?.companyDetails?.companyId || null,
    );
    setAuthorizationProposalBaseParams(baseParams);

    if (!proposalStatus || proposalStatus === PF_STATUS.NOT_STARTED) {
      setAuthorizationMode("fill-mode-selection");
      setAuthorizationProposalPdfUrl("");
      setShowAuthorizationFlowModal(true);
      return;
    }

    if (proposalStatus === PF_STATUS.STARTED) {
      setAuthorizationMode("fill-mode-selection");
      setAuthorizationProposalPdfUrl("");
      setShowAuthorizationFlowModal(true);
      return;
    }

    if (proposalStatus === PF_STATUS.FILLED) {
      setProposalFormFinalRes({
        policy: policy.id,
        filledFormPdf: policy.proposalForm,
      });

      let proposalPdfUrl = policy?.proposalForm || "";
      if (proposalPdfUrl) {
        try {
          const downloadRes = await downloadFile(proposalPdfUrl);
          proposalPdfUrl = downloadRes?.imageUrl || proposalPdfUrl;
        } catch (error) {
          console.error("Failed to prepare proposal pdf", error);
        }
      }

      setAuthorizationProposalPdfUrl(proposalPdfUrl);

      if (
        policy?.insurer_data?.leadSchemaName ===
        "mx_Future_Generali_India_Insurance_Quote"
      ) {
        setAuthorizationMode("quote-authorization");
      } else {
        setAuthorizationMode("authorization");
      }

      setShowAuthorizationFlowModal(true);
      return;
    }

    if (policy?.proposalForm) {
      await handleDownloadUrl(policy.proposalForm);
    }
  }, [handleDownloadUrl, policyDetails, setProposalFormFinalRes]);

  const formatCurrency = (value) =>
    value ? `₹${numberWithCommas(value)}` : "-";

  const formatDate = (value) =>
    value ? dayjs(value).format("DD/MM/YYYY") : "-";

  const documentVaultItems = useMemo(() => {
    const docs = Array.isArray(policyDetails?.documentsData)
      ? policyDetails.documentsData
      : [];
    const hasPolicyCopyFile = Boolean(policyDetails?.policyCopy);
    const shouldShowProposalForm = policyDetails?.showProposalForm === true;
    const shouldShowDeclarationUploads =
      policyMeta?.showMarineDeclaration !== false;

    const visibleDocs = docs.filter((doc) => {
      const documentPermission = resolveDocumentReadPermission(doc);
      const canReadDocument = hasDocumentPermissionForItem({
        currentClient,
        currentCompanyPermission,
        item: {
          ...doc,
          companyDetails: policyDetails?.companyDetails,
          companyId:
            policyDetails?.companyDetails?.id ||
            policyDetails?.companyDetails?.companyId ||
            policyDetails?.companyDetails?.company_id ||
            policyDetails?.companyId ||
            policyDetails?.company_id,
        },
        permissionKey: documentPermission,
      });
      const isProposalDocument =
        doc?.documentType === "proposal_form" ||
        doc?.documentType === "proposalForm";
      const isDeclarationDocument = /declaration/i.test(
        String(doc?.documentType || doc?.label || ""),
      );
      if (documentPermission && !canReadDocument) return false;
      if (isDeclarationDocument && !shouldShowDeclarationUploads) return false;
      if (isProposalDocument) return false;
      return true;
    });

    const items = visibleDocs
      .filter((doc) => {
        const isAvailable = Boolean(doc?.fileUrl);
        const isMandateLetter = doc?.documentType === "mandate_letter";
        if (hasPolicyCopyFile && isMandateLetter && !isAvailable) {
          return false;
        }
        return isAvailable || isMandateLetter;
      })
      .map((doc) => {
        const fileUrl = doc.fileUrl;
        const isAvailable = Boolean(fileUrl);
        const isMandateLetter = doc?.documentType === "mandate_letter";
        const isProposalDocument =
          doc?.documentType === "proposal_form" ||
          doc?.documentType === "proposalForm";
        const uploadedAt = doc.uploadedAt || doc.createdAt || doc.updatedAt;
        const uploadedAtTs = uploadedAt ? new Date(uploadedAt).getTime() : 0;
        const pendingStatusLabel =
          !isAvailable && !isMandateLetter && isProposalDocument
            ? "Pending Sign"
            : doc.statusLabel || "Pending";
        const shouldShowArrowSignIcon =
          isProposalDocument &&
          ["Pending Sign", "Not Started", "Pending"].includes(
            pendingStatusLabel,
          );

        const item = {
          id: doc.id || doc.documentType,
          name: doc.label || doc.documentType,
          status: isAvailable ? "Available" : pendingStatusLabel,
          date: uploadedAt ? formatDate(uploadedAt) : "-",
          onDownload: isAvailable ? () => handleDownloadUrl(fileUrl) : null,
          signIcon: shouldShowArrowSignIcon ? "arrow" : "edit",
          _isPendingAction: !isAvailable,
          _uploadedAtTs: uploadedAtTs,
          _isAvailable: isAvailable ? 1 : 0,
        };

        if (isMandateLetter) {
          item.onSign = !doc.fileUrl
            ? () => {
                trackDashboardCta(MIXPANEL_EVENTS.SIGN_MANDATE_CTA_CLICKED, {
                  user_id: currentClient?.id,
                  policy_id: policyDetails?.id || policyId,
                  ...getPolicyAnalyticsProperties(policyDetails),
                });
                setIsMandateAuthorizeModalOpen(true);
              }
            : null;
        }

        if (isProposalDocument && !doc.fileUrl) {
          item.onSign = () => {
            handleProposalAction();
          };
        }

        return item;
      });

    if (shouldShowProposalForm) {
      const canReadProposalDocument = hasDocumentPermissionForItem({
        currentClient,
        currentCompanyPermission,
        item: policyDetails,
        permissionKey: PERMISSION.READ_PROPOSAL_FILE,
      });

      if (!canReadProposalDocument) {
        items.sort((a, b) => {
          if (Number(b._isPendingAction) !== Number(a._isPendingAction)) {
            return Number(b._isPendingAction) - Number(a._isPendingAction);
          }
          return b._uploadedAtTs - a._uploadedAtTs;
        });
        return items;
      }

      const proposalStatus = String(
        policyDetails?.proposal_form_details?.status || "",
      ).trim();
      const proposalFileUrl = String(policyDetails?.proposalForm || "").trim();
      const proposalUpdatedAt =
        policyDetails?.proposal_form_details?.updatedAt ||
        policyDetails?.proposal_form_details?.createdAt ||
        policyDetails?.updatedAt ||
        policyDetails?.createdAt;
      const proposalUploadedAtTs = proposalUpdatedAt
        ? new Date(proposalUpdatedAt).getTime()
        : 0;

      let status = "Pending";
      if (proposalFileUrl && proposalStatus === PF_STATUS.SIGNED) {
        status = "Available";
      } else if (proposalStatus === PF_STATUS.FILLED) {
        status = "Pending Sign";
      } else if (proposalStatus === PF_STATUS.NOT_STARTED) {
        status = "Not Started";
      } else if (proposalStatus === PF_STATUS.SIGNED) {
        status = "Available";
      }

      if (hasPolicyCopyFile && status !== "Available") {
        items.sort((a, b) => {
          if (Number(b._isPendingAction) !== Number(a._isPendingAction)) {
            return Number(b._isPendingAction) - Number(a._isPendingAction);
          }
          return b._uploadedAtTs - a._uploadedAtTs;
        });
        return items;
      }

      items.push({
        id: "proposal_form",
        name: "Proposal Form",
        status,
        date: proposalUpdatedAt ? formatDate(proposalUpdatedAt) : "-",
        onDownload:
          status === "Available"
            ? () => handleDownloadUrl(proposalFileUrl)
            : null,
        onSign: status === "Available" ? undefined : () => handleProposalAction(),
        signIcon: status === "Pending Sign" ? "arrow" : "edit",
        _isPendingAction: status !== "Available",
        _uploadedAtTs: proposalUploadedAtTs,
        _isAvailable: proposalFileUrl ? 1 : 0,
      });
    }

    items.sort((a, b) => {
      if (Number(b._isPendingAction) !== Number(a._isPendingAction)) {
        return Number(b._isPendingAction) - Number(a._isPendingAction);
      }
      return b._uploadedAtTs - a._uploadedAtTs;
    });
    return items;
  }, [
    currentClient,
    currentCompanyPermission,
    handleProposalAction,
    policyDetails,
    policyMeta?.showMarineDeclaration,
  ]);

  const declarationUploads = useMemo(() => {
    if (!policyDetails?.declarationUploads) return [];
    return Array.isArray(policyDetails.declarationUploads)
      ? policyDetails.declarationUploads
      : [];
  }, [policyDetails?.declarationUploads]);

  const handleMarineDeclarationFileNow = (row) => {
    setActiveDeclarationRow(row || null);
    setIsMarineDeclarationOpen(false);
    setIsMarineDeclarationUploadOpen(true);
  };

  const actionItems = useMemo(() => {
    const items = [];

    if (policyMeta?.showLocationManager) {
      items.push({
        label: "Manage Locations",
        icon: <LocationManagerIcon />,
        onClick: () => {
          trackDashboardCta(MIXPANEL_EVENTS.LOCATION_MANAGER_CTA_CLICKED, {
            user_id: currentClient?.id,
            policy_id: policyDetails?.id || policyId,
            ...getPolicyAnalyticsProperties(policyDetails),
          });
          setIsLocationManagerOpen(true);
        },
      });
    }

    if (policyMeta?.showMarineDeclaration) {
      items.push({
        label: "Marine Declaration",
        icon: <MarineDeclarationIcon />,
        onClick: () => {
          trackDashboardCta(MIXPANEL_EVENTS.MARINE_DECLARATION_CTA_CLICKED, {
            user_id: currentClient?.id,
            policy_id: policyDetails?.id || policyId,
            ...getPolicyAnalyticsProperties(policyDetails),
          });
          setIsMarineDeclarationOpen(true);
        },
      });
    }

    if (canRequestChangesForPolicy) {
      items.push({
        label: "Request Changes",
        icon: <RequestChangesIcon />,
        onClick: () => {
          trackDashboardCta(MIXPANEL_EVENTS.REQUEST_CTA_CLICKED, {
            user_id: currentClient?.id,
            policy_id: policyDetails?.id || policyId,
            from: "policy_details",
            ...getPolicyAnalyticsProperties(policyDetails),
          });
          setIsRequestModalOpen(true);
        },
      });
    }

    if (canRaiseClaimForPolicy) {
      items.push({
        label: "Raise a Claim",
        icon: <RaiseClaimIcon />,
        onClick: () => {
          trackDashboardCta(MIXPANEL_EVENTS.CLAIM_REQUEST_CTA_CLICKED, {
            user_id: currentClient?.id,
            from: "policy_details",
          });
          setIsClaimModalOpen(true);
        },
      });
    }

    items.push({
      label: "Contact Support",
      icon: <ContactSupportIcon />,
      onClick: () => {
        trackContactSupportClicked({
          user_id: currentClient?.id,
          policy_id: policyDetails?.id || policyId,
          ...getPolicyAnalyticsProperties(policyDetails),
        });
        setIsSupportModalOpen(true);
      },
    });

    return items;
  }, [
    canRaiseClaimForPolicy,
    canRequestChangesForPolicy,
    policyMeta?.showLocationManager,
    policyMeta?.showMarineDeclaration,
    currentClient?.id,
    policyDetails,
    policyId,
  ]);

  const policyActivityItems = useMemo(() => {
    return policyActivities;
  }, [policyActivities]);

  const shouldShowAllPolicyActivities = policyActivities.length > 3;
  const preferredPolicyNumber =
    policyDetails?.insurerPolicyNumber ||
    policyDetails?.internalPolicyNumber ||
    "-";
  const businessAddress =
    [
      policyDetails?.companyDetails?.company_details?.address,
      policyDetails?.companyDetails?.company_details?.pincode,
    ]
      .filter(Boolean)
      .join(", ") || "-";

  if (isDetailsLoading) {
    return (
      <main className={dashboardStyle.dashboardPage}>
        <DashboardHeader />
        <NavigationBar />
        <DashboardPermissionGate
          activeMenu={PERMISSION.POLICIES_PAGE}
          readPermission={PERMISSION.READ_POLICY}
        >
          <div className={styles.pageContent}>
            <div className={styles.cardGrid}>
              <div
                className={`${styles.loadingCard} ${styles.skeletonCard} ${styles.skeletonHeaderCard}`}
              >
                <div
                  className={`${styles.skeletonBlock} ${styles.skeletonLineLg}`}
                />
                <div
                  className={`${styles.skeletonBlock} ${styles.skeletonLineMd}`}
                />
              </div>

              <div
                className={`${styles.loadingCard} ${styles.skeletonCard} ${styles.skeletonActionCard}`}
              >
                <div className={styles.skeletonMetricsRow}>
                  <div className={styles.skeletonMetricCard}>
                    <span
                      className={`${styles.skeletonBlock} ${styles.skeletonMetricLabel}`}
                    />
                    <span
                      className={`${styles.skeletonBlock} ${styles.skeletonMetricValue}`}
                    />
                  </div>
                  <div className={styles.skeletonMetricCard}>
                    <span
                      className={`${styles.skeletonBlock} ${styles.skeletonMetricLabel}`}
                    />
                    <span
                      className={`${styles.skeletonBlock} ${styles.skeletonMetricValue}`}
                    />
                  </div>
                  <div className={styles.skeletonMetricCard}>
                    <span
                      className={`${styles.skeletonBlock} ${styles.skeletonMetricLabel}`}
                    />
                    <span
                      className={`${styles.skeletonBlock} ${styles.skeletonMetricValue}`}
                    />
                  </div>
                </div>
              </div>

              <div className={styles.twoColumnRow}>
                <div className={`${styles.loadingCard} ${styles.skeletonCard}`}>
                  <div className={styles.skeletonActionRow}>
                    <span
                      className={`${styles.skeletonBlock} ${styles.skeletonActionIcon}`}
                    />
                    <span
                      className={`${styles.skeletonBlock} ${styles.skeletonLineSm}`}
                    />
                  </div>
                  <div className={styles.skeletonActionRow}>
                    <span
                      className={`${styles.skeletonBlock} ${styles.skeletonActionIcon}`}
                    />
                    <span
                      className={`${styles.skeletonBlock} ${styles.skeletonLineSm}`}
                    />
                  </div>
                  <div className={styles.skeletonActionRow}>
                    <span
                      className={`${styles.skeletonBlock} ${styles.skeletonActionIcon}`}
                    />
                    <span
                      className={`${styles.skeletonBlock} ${styles.skeletonLineSm}`}
                    />
                  </div>
                </div>
                <div className={`${styles.loadingCard} ${styles.skeletonCard}`}>
                  <div
                    className={`${styles.skeletonBlock} ${styles.skeletonLineMd}`}
                  />
                  <div
                    className={`${styles.skeletonBlock} ${styles.skeletonLineSm}`}
                  />
                  <div
                    className={`${styles.skeletonBlock} ${styles.skeletonLineSm}`}
                  />
                  <div
                    className={`${styles.skeletonBlock} ${styles.skeletonLineMd}`}
                  />
                </div>
              </div>

              <div className={styles.twoColumnRow}>
                <div className={`${styles.loadingCard} ${styles.skeletonCard}`}>
                  <div
                    className={`${styles.skeletonBlock} ${styles.skeletonLineMd}`}
                  />
                  <div
                    className={`${styles.skeletonBlock} ${styles.skeletonLineSm}`}
                  />
                  <div
                    className={`${styles.skeletonBlock} ${styles.skeletonLineMd}`}
                  />
                  <div
                    className={`${styles.skeletonBlock} ${styles.skeletonLineSm}`}
                  />
                </div>
                <div className={`${styles.loadingCard} ${styles.skeletonCard}`}>
                  <div className={styles.skeletonActionRow}>
                    <span
                      className={`${styles.skeletonBlock} ${styles.skeletonActionIcon}`}
                    />
                    <span
                      className={`${styles.skeletonBlock} ${styles.skeletonLineSm}`}
                    />
                  </div>
                  <div className={styles.skeletonActionRow}>
                    <span
                      className={`${styles.skeletonBlock} ${styles.skeletonActionIcon}`}
                    />
                    <span
                      className={`${styles.skeletonBlock} ${styles.skeletonLineSm}`}
                    />
                  </div>
                  <div className={styles.skeletonActionRow}>
                    <span
                      className={`${styles.skeletonBlock} ${styles.skeletonActionIcon}`}
                    />
                    <span
                      className={`${styles.skeletonBlock} ${styles.skeletonLineSm}`}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </DashboardPermissionGate>
      </main>
    );
  }

  if (!policyDetails) {
    return (
      <main className={dashboardStyle.dashboardPage}>
        <DashboardHeader />
        <NavigationBar />
        <DashboardPermissionGate
          activeMenu={PERMISSION.POLICIES_PAGE}
          readPermission={PERMISSION.READ_POLICY}
        >
          <div className={styles.pageContent}>
            <div className={styles.loadingCard}>Policy details not found.</div>
          </div>
        </DashboardPermissionGate>
      </main>
    );
  }

  return (
    <>
      <Head>
        <title>Policy Details | BimaKavach</title>
        <meta name="description" content="" />
        <meta name="robots" content="noindex" />
      </Head>
      <main className={dashboardStyle.dashboardPage}>
        <DashboardHeader />
        <NavigationBar />
        <DashboardPermissionGate
          activeMenu={PERMISSION.POLICIES_PAGE}
          readPermission={PERMISSION.READ_POLICY}
        >
          <div className={styles.pageContent}>
            <div className={styles.cardGrid}>
              <HeaderCard
                onBack={() => router.back()}
                productImage={policyDetails?.product_data?.product?.image}
                insurerImage={policyDetails?.insurer_data?.image}
                insurerName={policyDetails?.insurer_data?.name}
                productName={policyDetails?.product_data?.product?.name}
                policyNumber={preferredPolicyNumber}
                description={
                  policyDetails?.product_data?.product?.description ||
                  "No description available."
                }
                isPendingAction={policyMeta?.isPendingAction}
                hasPolicyCopy={policyMeta?.hasPolicyCopy}
                isPolicyCopyRestricted={
                  Boolean(policyDetails?.policyCopy) && !policyMeta?.canReadPolicyCopy
                }
                isDownloading={isDownloading}
                onDownload={handleDownloadPolicyCopy}
                onRenewPolicy={
                  policyMeta?.isRenewable && policyMeta?.isRenewalWindowOpen
                    ? () => {
                        trackDashboardCta(MIXPANEL_EVENTS.RENEWAL_CTA_CLICKED, {
                          user_id: currentClient?.id,
                          policy_id: policyDetails?.id || policyId,
                          ...getPolicyAnalyticsProperties(policyDetails),
                        });
                        setIsSupportModalOpen(true);
                      }
                    : undefined
                }
                metrics={[
                  {
                    label: policyMeta?.sumInsuredLabel,
                    value: formatCurrency(policyMeta?.sumInsuredValue),
                  },
                  {
                    label: "Annual premium",
                    value: formatCurrency(policyDetails?.premium),
                  },
                  ...(policyMeta?.isRenewable
                    ? [
                        {
                          label: "Renewal date",
                          value: formatDate(policyDetails?.policyEndDate),
                        },
                      ]
                    : []),
                ]}
              />

              <ActionsCard actions={actionItems} />

              <div className={styles.twoColumnRow}>
                <PolicyExtraInfoCard
                  grossPremium={formatCurrency(policyDetails?.premium)}
                  policyId={preferredPolicyNumber}
                  sumInsured={formatCurrency(
                    policyDetails?.limitOfLiability ||
                      policyDetails?.totalSumInsured,
                  )}
                  insurerName={policyDetails?.insurer_data?.name || "-"}
                  effectiveDate={formatDate(policyDetails?.policyStartDate)}
                  expirationDate={formatDate(policyDetails?.policyEndDate)}
                  relationshipManager={
                    policyDetails?.companyDetails?.user?.relationshipManager
                      ?.name || "-"
                  }
                  relationshipManagerImage={
                    policyDetails?.companyDetails?.user?.relationshipManager
                      ?.imageUrl ||
                    `https://${NEXT_IMAGE_BASE_URL}/v4/bk-avtars/BK_Avatar_Img1.webp`
                  }
                  businessName={policyDetails?.companyDetails?.companyName || "-"}
                  businessAddress={businessAddress}
                  onCTAClick={() => setIsSupportModalOpen(true)}
                />
                <DocumentVaultCard
                  isScroll={true}
                  onViewAll={() => setIsDocumentModalOpen(true)}
                  items={documentVaultItems}
                />
              </div>
              <div className={styles.twoColumnRow}>
                <CoverageDetailsCard
                isScroll={true}
                isLoading={isCoverageLoading}
                items={coverageDetails.map((item) => ({
                  id: item?.id,
                  title: item?.title,
                  description: item?.description,
                }))}
                downloadPolicyWordings={
                  wordingsUrl ? handleDownloadPolicyWordings : null
                }
                downloadLabel={
                  isWordingsLoading
                    ? "Checking Policy Wordings..."
                    : "Download Policy Wordings"
                }
                isDownloadDisabled={isWordingsLoading}
              />
              <PolicyActivityCard
                isScroll={true}
                onViewAll={
                  shouldShowAllPolicyActivities
                    ? () => setIsActivityModalOpen(true)
                    : undefined
                }
                items={policyActivityItems}
              />
            </div>
          </div>
        </div>
        </DashboardPermissionGate>

        <ContentModal
          show={isDocumentModalOpen}
          handleClose={() => setIsDocumentModalOpen(false)}
          isScroll={true}
          title="Document Vault"
          description="Premium payment record for this policy"
        >
          <DocumentVaultCard
            showTitle={false}
            showFooter={false}
            items={documentVaultItems}
          />
        </ContentModal>

        <FileNewClaimModal
          show={isClaimModalOpen}
          handleClose={() => setIsClaimModalOpen(false)}
          title="Tell Us What Happened"
          userPolicyList={canRaiseClaimForPolicy ? policyActionablePolicies : []}
          initialPolicyId={policyDetails?.id || null}
          hasPermission={canRaiseClaimForPolicy}
          onSuccess={() => {
            setIsClaimModalOpen(false);
            router.reload();
          }}
        />

        <FileNewRequestModal
          show={isRequestModalOpen}
          handleClose={() => setIsRequestModalOpen(false)}
          title="Raise a New Request"
          userPolicyList={
            canRequestChangesForPolicy ? policyActionablePolicies : []
          }
          initialPolicyId={policyDetails?.id || null}
          hasPermission={canRequestChangesForPolicy}
          onSuccess={() => {
            setIsRequestModalOpen(false);
            router.reload();
          }}
        />

        <MandateSignModal
          show={isMandateSignModalOpen}
          handleClose={closeMandateSignModal}
          companyId={
            policyDetails?.companyDetails?.id ||
            policyDetails?.companyDetails?.companyId ||
            policyDetails?.companyId ||
            null
          }
          onUpload={(blob) => handleUploadSignedDocument(blob)}
        />

        <ContentModal
          show={isMandateAuthorizeModalOpen}
          handleClose={() => setIsMandateAuthorizeModalOpen(false)}
          title="Authorise Your Mandate"
          modalClassName={authorizationStyles.authorizationModal}
          bodyClassName={authorizationStyles.authorizationBody}
        >
          <div className={authorizationStyles.stepsContentOuter}>
            <div className={authorizationStyles.stepGridHdr}>
              <h4 className="font24-b text-secondary mt-3 mb-2">
                Sign your Mandate Letter
              </h4>
              <p className="font16-m text-secondaryLight mb-3">
                Download, sign, and upload your mandate letter to proceed. This
                will help us issue your policy without delays.
              </p>
            </div>
            <div className={authorizationStyles.stepGrid}>
              <button
                type="button"
                className={authorizationStyles.actionCard}
                onClick={() => {
                  trackDashboardCta(MIXPANEL_EVENTS.SIGN_MANDATE_OPTION_SUBMITTED, {
                    user_id: currentClient?.id,
                    policy_id: policyDetails?.id || policyId,
                    option: "Manual Sign",
                    ...getPolicyAnalyticsProperties(policyDetails),
                  });
                  setIsMandateAuthorizeModalOpen(false);
                  setShowManualMandateSignModal(true);
                }}
              >
                <div className={authorizationStyles.actionCardHeader}>
                  <h4 className="font16-b">Manual signing</h4>
                </div>
                <div className={authorizationStyles.actionCardFooter}>
                  <p className="font14-m text-gray-light">
                    Download, sign, and upload your mandate letter.
                  </p>
                  <span className={authorizationStyles.actionArrow}>
                    <ArrowRight />
                  </span>
                </div>
              </button>
              <button
                type="button"
                className={authorizationStyles.actionCard}
                onClick={() => {
                  trackDashboardCta(MIXPANEL_EVENTS.SIGN_MANDATE_OPTION_SUBMITTED, {
                    user_id: currentClient?.id,
                    policy_id: policyDetails?.id || policyId,
                    option: "eSign",
                    ...getPolicyAnalyticsProperties(policyDetails),
                  });
                  setIsMandateAuthorizeModalOpen(false);
                  setIsMandateSignModalOpen(true);
                }}
              >
                <div className={authorizationStyles.actionCardHeader}>
                  <h4 className="font16-b">Sign online</h4>
                  <span className={authorizationStyles.newBadge}>
                    <span></span> Recommended
                  </span>
                </div>
                <div className={authorizationStyles.actionCardFooter}>
                  <p className="font14-m text-gray-light">
                    Review and sign your mandate letter digitally in a few
                    clicks.
                  </p>
                  <span className={authorizationStyles.actionArrow}>
                    <ArrowRight />
                  </span>
                </div>
              </button>
            </div>
          </div>
        </ContentModal>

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
            onUploadSuccess={() => {
              setShowManualMandateSignModal(false);
              router.reload();
            }}
          />
        </ContentModal>

        <ContentModal
          show={isActivityModalOpen}
          handleClose={() => setIsActivityModalOpen(false)}
          isScroll={true}
          title="Policy Activity"
          description="All Activity under this policy"
        >
          <PolicyActivityCard
            showTitle={false}
            showFooter={false}
            items={policyActivityItems}
          />
        </ContentModal>

        <SupportContactModal
          show={isSupportModalOpen}
          handleClose={() => setIsSupportModalOpen(false)}
          onCallNow={async () => {
            trackDashboardCta(MIXPANEL_EVENTS.CONTACT_SUPPORT_OPTION, {
              user_id: currentClient?.id,
              Type: "call",
            });
            await trackSupportAction({
              actionType: "call_now_clicked",
              actionSource: "policy_details_support_modal_call_now",
            });
          }}
          onReserveCall={() => {
            trackDashboardCta(MIXPANEL_EVENTS.CONTACT_SUPPORT_OPTION, {
              user_id: currentClient?.id,
              Type: "Book Appointment",
            });
          }}
          onScheduleSubmit={async ({ selectedDay, selectedTime }) => {
            trackDashboardCta(MIXPANEL_EVENTS.CONTACT_SUPPORT_SUBMITTED, {
              user_id: currentClient?.id,
              details: {
                selectedDay,
                selectedTime,
                page: router.asPath || router.pathname,
              },
            });
            await trackSupportAction({
              actionType: "schedule_call_submitted",
              actionSource: "policy_details_support_modal_schedule_call",
              scheduledDate: selectedDay?.date || null,
              scheduledTimeSlot: selectedTime || null,
              metaJson: {
                selectedDayLabel: selectedDay?.day || null,
              },
            });
          }}
        />

        <LocationManagerModal
          show={isLocationManagerOpen && policyMeta?.showLocationManager}
          onClose={() => setIsLocationManagerOpen(false)}
          policyId={policyId}
          productId={
            policyDetails?.product_data?.product?.id ||
            policyDetails?.product_data?.id ||
            policyDetails?.product ||
            null
          }
          productName={getPolicyAnalyticsProperties(policyDetails)["Product Name"]}
          insurerName={getPolicyAnalyticsProperties(policyDetails)["Insurer Name"]}
        />

        <MarineDeclarationTableModal
          show={isMarineDeclarationOpen && policyMeta?.showMarineDeclaration}
          onClose={() => setIsMarineDeclarationOpen(false)}
          items={declarationUploads}
          onDownload={(fileUrl) => handleDownloadUrl(fileUrl)}
          onFileNow={handleMarineDeclarationFileNow}
          policyStartDate={policyDetails?.policyStartDate}
          declarationType={policyDetails?.declarationType}
        />

        <MarineDeclarationModal
          show={
            isMarineDeclarationUploadOpen && policyMeta?.showMarineDeclaration
          }
          onClose={() => {
            setIsMarineDeclarationUploadOpen(false);
            setActiveDeclarationRow(null);
          }}
          onDownload={handleDownloadMarineDeclarationTemplate}
          isDownloadDisabled={isMarineTemplateLoading}
          policyId={policyDetails?.id || policyId}
          companyDetails={policyDetails?.companyDetails}
          insurerDetails={policyDetails?.insurer_data}
          productData={
            policyDetails?.product_data?.product || policyDetails?.product_data
          }
          declarationPeriod={activeDeclarationRow}
          declarationValue={activeDeclarationRow?.declarationValue ?? 0}
          onSubmitSuccess={refreshPolicyDetails}
        />

        <ProposalAuthorizationModal
          show={showAuthorizationFlowModal}
          handleClose={() => {
            setShowAuthorizationFlowModal(false);
            setAuthorizationMode("authorization");
            setAuthorizationProposalBaseParams("");
          }}
          policyId={authorizationPolicyId}
          companyId={authorizationCompanyId}
          proposalPdfUrl={authorizationProposalPdfUrl}
          mode={authorizationMode}
          proposalBaseParams={authorizationProposalBaseParams}
          onCloseAfterUpload={refreshPolicyDetails}
        />
      </main>
    </>
  );
};

export default PolicyDetails;
