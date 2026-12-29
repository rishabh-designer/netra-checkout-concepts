import React, { useContext, useEffect, useMemo, useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import dayjs from "dayjs";
import { toast } from "react-toastify";

import dashboardStyle from "../DashboardPage.module.css";
import DashboardHeader from "@/component/new-components/DashboardHeader";
import NavigationBar from "@/component/new-components/NavigationBar";
import PoliciesOverview from "@/component/new-components/PoliciesOverview";
import ProposalPoliciesContainer from "@/component/new-components/ProposalPoliciesContainer";
import ArrowLeft from "@/component/v3/Icons/ArrowLeft";
import ProposalDocumentsIcon from "@/pages/dashboard/components/Icons/ProposalDocumentsIcon";
import DashboardContext from "@/ContextAPI/DashboardContext";
import StateContext from "@/StateContext";
import EmptyCardModal from "@/component/v3/BIDashboard/EmptyCardModal";
import ProposalAuthorizationModal from "@/component/new-components/PolicyDetails/ProposalAuthorizationModal";
import { downloadFile } from "@/services/dashboardService";
import { popupOpenWithCheckingPermission } from "@/utils";
import {
  hasDocumentPermissionForItem,
  hasPermission,
  PERMISSION,
  PF_STATUS,
} from "@/utils";
import {
  MIXPANEL_EVENTS,
  trackDashboardCta,
} from "@/utils/analytics/mixpanel";

const PROPOSAL_STATUS = {
  NOT_STARTED: "Not Started",
  IN_PROGRESS: "In Progress",
  PENDING_SIGNATURE: "Pending Sign",
  DOWNLOAD_READY: "Available",
  EXPIRED: "Expired",
};

const proposalStatusFilterOptions = [
  { name: "All", value: "all" },
  { name: "Not Started", value: PROPOSAL_STATUS.NOT_STARTED },
  { name: "In Progress", value: PROPOSAL_STATUS.IN_PROGRESS },
  { name: "Pending Sign", value: PROPOSAL_STATUS.PENDING_SIGNATURE },
  {
    name: "Available",
    value: PROPOSAL_STATUS.DOWNLOAD_READY,
  },
  { name: "Expired", value: PROPOSAL_STATUS.EXPIRED },
];

const proposalYearOptions = [
  { name: "All", value: "all" },
  { name: "2026", value: "2026" },
  { name: "2025", value: "2025" },
  { name: "2024", value: "2024" },
];

const hasAvailableProposalDocument = (policy) =>
  policy?.proposal_form_details?.status === PF_STATUS.SIGNED &&
  Boolean(policy?.proposalForm);

const shouldShowProposalDocument = (policy) => {
  const isProposalRelevant =
    policy?.showProposalForm === true ||
    policy?.proposal_form_status === PF_STATUS.SIGNED;

  if (!isProposalRelevant) return false;

  return !policy?.policyCopy || hasAvailableProposalDocument(policy);
};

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

export default function ProposalDocuments() {
  const router = useRouter();
  const initialSearchTerm =
    typeof router.query.search === "string" ? router.query.search : "";
  const { userPolicyList, fetchUserPolicy } = useContext(DashboardContext);
  const { currentClient, currentCompanyPermission, setProposalFormFinalRes } =
    useContext(StateContext);
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [showAuthorizationFlowModal, setShowAuthorizationFlowModal] =
    useState(false);
  const [authorizationMode, setAuthorizationMode] = useState("authorization");
  const [authorizationPolicyId, setAuthorizationPolicyId] = useState(null);
  const [authorizationCompanyId, setAuthorizationCompanyId] = useState(null);
  const [authorizationProposalPdfUrl, setAuthorizationProposalPdfUrl] =
    useState("");
  const [authorizationProposalBaseParams, setAuthorizationProposalBaseParams] =
    useState("");
  const isPolicyExpired = (policy) => {
    const endDate = policy?.policyEndDate ? dayjs(policy.policyEndDate) : null;
    return Boolean(
      endDate && endDate.isValid() && endDate.isBefore(dayjs(), "day"),
    );
  };

  const hasSignedProposal = hasAvailableProposalDocument;

  const resolvedClient = useMemo(() => {
    const fallbackClient =
      typeof window !== "undefined"
        ? JSON.parse(sessionStorage.getItem("currentClient") || "null")
        : null;
    return currentClient?.id ? currentClient : fallbackClient;
  }, [currentClient]);
  const proposalReadablePolicies = useMemo(
    () =>
      userPolicyList.filter((policy) => {
        if (!shouldShowProposalDocument(policy)) return false;

        const isSignedProposal = hasSignedProposal(policy);
        if (!isSignedProposal) return true;

        return hasDocumentPermissionForItem({
          currentClient: resolvedClient,
          currentCompanyPermission,
          item: policy,
          permissionKey: PERMISSION.READ_PROPOSAL_FILE,
        });
      }),
    [resolvedClient, currentCompanyPermission, userPolicyList],
  );

  useEffect(() => {
    if (!router.isReady) return;
    const fallbackClient =
      typeof window !== "undefined"
        ? JSON.parse(sessionStorage.getItem("currentClient") || "null")
        : null;
    const clientId = currentClient?.id || fallbackClient?.id;
    if (!clientId) return;
    trackDashboardCta(MIXPANEL_EVENTS.PROPOSAL_DOCUMENTS_PAGE_VISITED, {
      user_id: clientId,
    });
    fetchUserPolicy(clientId, "0", { force: true });
  }, [currentClient?.id, fetchUserPolicy, router.isReady]);

  const refreshPoliciesAfterUpload = async () => {
    const client =
      typeof window !== "undefined"
        ? JSON.parse(sessionStorage.getItem("currentClient") || "null")
        : null;

    if (client?.id) {
      await fetchUserPolicy(client.id, "0", { force: true });
    }

    setShowAuthorizationFlowModal(false);
    setAuthorizationMode("authorization");
    setAuthorizationProposalBaseParams("");
  };

  const getProposalStatus = (policy) => {
    if (isPolicyExpired(policy)) {
      return PROPOSAL_STATUS.EXPIRED;
    }

    const proposalStatus = policy?.proposal_form_details?.status;

    if (!proposalStatus || proposalStatus === PF_STATUS.NOT_STARTED) {
      return PROPOSAL_STATUS.NOT_STARTED;
    }
    if (proposalStatus === PF_STATUS.STARTED) {
      return PROPOSAL_STATUS.IN_PROGRESS;
    }
    if (proposalStatus === PF_STATUS.FILLED) {
      return PROPOSAL_STATUS.PENDING_SIGNATURE;
    }
    if (proposalStatus === PF_STATUS.SIGNED) {
      return PROPOSAL_STATUS.DOWNLOAD_READY;
    }

    return PROPOSAL_STATUS.NOT_STARTED;
  };

  const getProposalSwitchBucket = (policy) => {
    const status = getProposalStatus(policy);
    if (status === PROPOSAL_STATUS.NOT_STARTED) return "start_asap";
    if (status === PROPOSAL_STATUS.IN_PROGRESS) return "in_progress";
    if (status === PROPOSAL_STATUS.PENDING_SIGNATURE) return "not_signed";
    return "all";
  };

  const getProposalYear = (policy) => {
    const sourceDate = policy?.policyStartDate || policy?.policyEndDate;
    const parsed = sourceDate ? dayjs(sourceDate) : null;
    return parsed && parsed.isValid() ? parsed.year() : null;
  };

  const {
    proposalDocumentsCount,
    proposalExpiringSoonCount,
    proposalNeedActionCount,
  } = useMemo(() => {
    let proposalCount = 0;
    let proposalExpiringSoon = 0;
    let proposalNeedAction = 0;
    const now = dayjs();
    const expireSoonCutoff = now.add(60, "day");

    proposalReadablePolicies.forEach((policy) => {
      const isProposalRelevant = shouldShowProposalDocument(policy);
      if (isProposalRelevant) {
        proposalCount += 1;
        const switchBucket = getProposalSwitchBucket(policy);
        if (
          switchBucket === "start_asap" ||
          switchBucket === "in_progress" ||
          switchBucket === "not_signed"
        ) {
          proposalNeedAction += 1;
        }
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
          if (isProposalRelevant) {
            proposalExpiringSoon += 1;
          }
        }
      }
    });

    return {
      proposalDocumentsCount: proposalCount,
      proposalExpiringSoonCount: proposalExpiringSoon,
      proposalNeedActionCount: proposalNeedAction,
    };
  }, [proposalReadablePolicies]);

  const handleDownloadProposalForm = async (policy) => {
    if (
      !policy?.proposalForm ||
      !hasDocumentPermissionForItem({
        currentClient: resolvedClient,
        currentCompanyPermission,
        item: policy,
        permissionKey: PERMISSION.READ_PROPOSAL_FILE,
      })
    ) {
      return;
    }
    try {
      const res = await downloadFile(policy.proposalForm);
      if (res?.imageUrl) {
        trackDashboardCta(MIXPANEL_EVENTS.DOWNLOAD_DOCUMENTS_CTA_CLICKED, {
          user_id: resolvedClient?.id,
          policy_id: policy?.id,
          "page url": router.asPath || router.pathname,
          document_type: "Proposal Document",
        });
        popupOpenWithCheckingPermission(res.imageUrl);
      }
    } catch (error) {
      // Keep silent to match existing dashboard behavior.
    }
  };

  const getActionLabel = (policy) => {
    if (hasSignedProposal(policy)) {
      return "Download";
    }

    if (
      policy?.insurer_data?.leadSchemaName ===
      "mx_Future_Generali_India_Insurance_Quote"
    )
      return "Sign Quote";

    const proposalStatus = policy?.proposal_form_details?.status;
    if (!proposalStatus || proposalStatus === PF_STATUS.NOT_STARTED) {
      return "Fill Proposal";
    }
    if (proposalStatus === PF_STATUS.STARTED) {
      return "Continue File";
    }
    if (proposalStatus === PF_STATUS.FILLED) {
      return policy?.insurer_data?.leadSchemaName ===
        "mx_Future_Generali_India_Insurance_Quote"
        ? "Sign Quote"
        : "Sign Proposal";
    }
    return "View Policy";
  };

  const isActionVisible = (policy) => {
    if (!shouldShowProposalDocument(policy)) {
      return false;
    }

    if (isPolicyExpired(policy)) {
      return hasSignedProposal(policy);
    }

    const proposalStatus = policy?.proposal_form_details?.status;
    return (
      hasSignedProposal(policy) ||
      proposalStatus === PF_STATUS.NOT_STARTED ||
      proposalStatus === PF_STATUS.STARTED ||
      proposalStatus === PF_STATUS.FILLED
    );
  };

  const handleProposalAction = async (policy) => {
    if (hasSignedProposal(policy)) {
      await handleDownloadProposalForm(policy);
      return;
    }

    if (
      !hasPermission(currentCompanyPermission, PERMISSION.WRITE_PROPOSAL_FORM)
    ) {
      setShowPermissionModal(true);
      return;
    }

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
    const proposalStatus = policy?.proposal_form_details?.status;

    if (!proposalStatus || proposalStatus === PF_STATUS.NOT_STARTED) {
      trackDashboardCta(MIXPANEL_EVENTS.FILL_PROPOSAL_FORM_CTA_CLICKED, {
        user_id: resolvedClient?.id,
        policy_id: policy?.id,
        ...getPolicyAnalyticsProperties(policy),
      });
      setAuthorizationMode("fill-mode-selection");
      setAuthorizationPolicyId(policy?.id || null);
      setAuthorizationCompanyId(
        policy?.companyDetails?.id || policy?.companyDetails?.companyId || null,
      );
      setAuthorizationProposalPdfUrl("");
      setAuthorizationProposalBaseParams(baseParams);
      setShowAuthorizationFlowModal(true);
      return;
    }

    if (proposalStatus === PF_STATUS.STARTED) {
      trackDashboardCta(MIXPANEL_EVENTS.FILL_PROPOSAL_FORM_CTA_CLICKED, {
        user_id: resolvedClient?.id,
        policy_id: policy?.id,
        ...getPolicyAnalyticsProperties(policy),
      });
      setAuthorizationMode("fill-mode-selection");
      setAuthorizationPolicyId(policy?.id || null);
      setAuthorizationCompanyId(
        policy?.companyDetails?.id || policy?.companyDetails?.companyId || null,
      );
      setAuthorizationProposalPdfUrl("");
      setAuthorizationProposalBaseParams(baseParams);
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
          // Continue with original URL if signed URL generation fails.
        }
      }

      if (
        policy?.insurer_data?.leadSchemaName ===
        "mx_Future_Generali_India_Insurance_Quote"
      ) {
        trackDashboardCta(MIXPANEL_EVENTS.SIGN_YOUR_QUOTE_CTA_CLICKED, {
          user_id: resolvedClient?.id,
          policy_id: policy?.id,
          ...getPolicyAnalyticsProperties(policy),
        });
        setAuthorizationPolicyId(policy?.id || null);
        setAuthorizationMode("quote-authorization");
        setAuthorizationCompanyId(
          policy?.companyDetails?.id ||
            policy?.companyDetails?.companyId ||
            null,
        );
        setAuthorizationProposalPdfUrl(proposalPdfUrl);
        setAuthorizationProposalBaseParams(baseParams);
        setShowAuthorizationFlowModal(true);
        return;
      }

      if (policy?.proposal_form_details?.isOnlineForm) {
        trackDashboardCta(MIXPANEL_EVENTS.SIGN_YOUR_PROPOSAL_CTA_CLICKED, {
          user_id: resolvedClient?.id,
          policy_id: policy?.id,
          ...getPolicyAnalyticsProperties(policy),
        });
        setAuthorizationPolicyId(policy?.id || null);
        setAuthorizationMode("authorization");
        setAuthorizationCompanyId(
          policy?.companyDetails?.id ||
            policy?.companyDetails?.companyId ||
            null,
        );
        setAuthorizationProposalPdfUrl(proposalPdfUrl);
        setAuthorizationProposalBaseParams(baseParams);
        setShowAuthorizationFlowModal(true);
      } else {
        trackDashboardCta(MIXPANEL_EVENTS.SIGN_YOUR_PROPOSAL_CTA_CLICKED, {
          user_id: resolvedClient?.id,
          policy_id: policy?.id,
          ...getPolicyAnalyticsProperties(policy),
        });
        router.push(`/proposal-form/offline/?${baseParams}`);
      }
    }
  };

  return (
    <>
      <Head>
        <title>Proposal Documents | BimaKavach</title>
        <meta name="description" content="" />
        <meta name="robots" content="noindex" />
      </Head>
      <main className={dashboardStyle.dashboardPage}>
        <DashboardHeader />
        <NavigationBar />
        <PoliciesOverview
          icon={<ProposalDocumentsIcon />}
          title="Your Proposal Documents"
          description="Complete and track your proposal documents here"
          breadcrumbLabel="DOCUMENTS"
          backAction={{
            onClick: () => router.back(),
            icon: <ArrowLeft />,
            ariaLabel: "Back to documents",
          }}
          metrics={[
            { label: "Needs Action", value: proposalNeedActionCount },
            { label: "Total Documents", value: proposalDocumentsCount },
            { label: "Expiring Soon", value: proposalExpiringSoonCount },
          ]}
          actions={[
            {
              label: "Talk to an Expert",
              variant: "outline",
              modalType: "contact-support",
            },
          ]}
        />
        <ProposalPoliciesContainer
          items={proposalReadablePolicies}
          initialSearchTerm={initialSearchTerm}
          policyFilter={shouldShowProposalDocument}
          searchPlaceholder="Search by policy, insurer, or proposal"
          switchMode="single"
          switchLabel="Needs Action Only"
          switchToggleFilter={(policy) => {
            const switchBucket = getProposalSwitchBucket(policy);
            return (
              switchBucket === "start_asap" ||
              switchBucket === "in_progress" ||
              switchBucket === "not_signed"
            );
          }}
          statusOptionsOverride={proposalStatusFilterOptions}
          yearOptionsOverride={proposalYearOptions}
          getPolicyStatusOverride={getProposalStatus}
          getFilterStatus={getProposalStatus}
          getFilterYear={getProposalYear}
          getSwitchBucket={getProposalSwitchBucket}
          actionLabel={getActionLabel}
          isActionVisible={isActionVisible}
          onAction={handleProposalAction}
        />
      </main>
      <EmptyCardModal
        show={showPermissionModal}
        handleClose={() => setShowPermissionModal(false)}
      />
      <ProposalAuthorizationModal
        show={showAuthorizationFlowModal}
        handleClose={() => {
          setShowAuthorizationFlowModal(false);
          setAuthorizationMode("authorization");
          setAuthorizationProposalBaseParams("");
        }}
        onCloseAfterUpload={refreshPoliciesAfterUpload}
        policyId={authorizationPolicyId}
        companyId={authorizationCompanyId}
        proposalPdfUrl={authorizationProposalPdfUrl}
        mode={authorizationMode}
        proposalBaseParams={authorizationProposalBaseParams}
      />
    </>
  );
}
