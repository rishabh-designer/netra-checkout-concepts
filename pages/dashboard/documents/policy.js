import React, { useContext, useMemo } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import dayjs from "dayjs";

import dashboardStyle from "../DashboardPage.module.css";
import DashboardHeader from "@/component/new-components/DashboardHeader";
import NavigationBar from "@/component/new-components/NavigationBar";
import PoliciesOverview from "@/component/new-components/PoliciesOverview";
import PoliciesContainer from "@/component/new-components/PoliciesContainer";
import ArrowLeft from "@/component/v3/Icons/ArrowLeft";
import PolicyDocumentsIcon from "../components/Icons/PolicyDocumentsIcon";
import DashboardContext from "@/ContextAPI/DashboardContext";
import { downloadFile } from "@/services/dashboardService";
import StateContext from "@/StateContext";
import {
  PERMISSION,
  hasDocumentPermissionForItem,
  popupOpenWithCheckingPermission,
} from "@/utils";
import {
  MIXPANEL_EVENTS,
  trackDashboardCta,
} from "@/utils/analytics/mixpanel";

export default function PolicyDocuments() {
  const router = useRouter();
  const { userPolicyList } = useContext(DashboardContext);
  const { currentClient, currentCompanyPermission } = useContext(StateContext);
  const resolvedClient = useMemo(() => {
    const sessionClient =
      typeof window !== "undefined"
        ? JSON.parse(sessionStorage.getItem("currentClient") || "null")
        : null;
    return currentClient?.id ? currentClient : sessionClient;
  }, [currentClient]);
  const readablePolicyDocuments = useMemo(
    () =>
      userPolicyList.filter(
        (policy) =>
          Boolean(policy?.policyCopy) &&
          hasDocumentPermissionForItem({
            currentClient: resolvedClient,
            currentCompanyPermission,
            item: policy,
            permissionKey: PERMISSION.READ_POLICY_FILE,
          }),
      ),
    [resolvedClient, currentCompanyPermission, userPolicyList],
  );
  const { policyDocumentsCount, policyExpiringSoonCount, policyNewDocumentsCount } =
    useMemo(() => {
      let policyCount = 0;
      let expiringSoonCount = 0;
      let policyNewCount = 0;
      const now = dayjs();
      const expireSoonCutoff = now.add(60, "day");
      const isWithinLast7Days = (value) => {
        if (!value) return false;
        const parsed = dayjs(value);
        if (!parsed.isValid()) return false;
        const diffDays = now.diff(parsed, "day");
        return diffDays >= 0 && diffDays <= 7;
      };

      readablePolicyDocuments.forEach((policy) => {
        const hasPolicyCopy = Boolean(policy?.policyCopy);
        if (hasPolicyCopy) {
          policyCount += 1;
          if (isWithinLast7Days(policy?.policyCopyUploadDate)) {
            policyNewCount += 1;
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
            if (hasPolicyCopy) {
              expiringSoonCount += 1;
            }
          }
        }
      });

      return {
        policyDocumentsCount: policyCount,
        policyExpiringSoonCount: expiringSoonCount,
        policyNewDocumentsCount: policyNewCount,
      };
    }, [readablePolicyDocuments]);

  const handleDownloadPolicyCopy = async (policy) => {
    if (
      !policy?.policyCopy ||
      !hasDocumentPermissionForItem({
        currentClient: resolvedClient,
        currentCompanyPermission,
        item: policy,
        permissionKey: PERMISSION.READ_POLICY_FILE,
      })
    ) {
      return;
    }
    try {
      const res = await downloadFile(policy.policyCopy);
      if (res?.imageUrl) {
        trackDashboardCta(MIXPANEL_EVENTS.DOWNLOAD_DOCUMENTS_CTA_CLICKED, {
          user_id: resolvedClient?.id,
          policy_id: policy?.id,
          "page url": router.asPath || router.pathname,
          document_type: "Policy Copy",
        });
        popupOpenWithCheckingPermission(res.imageUrl);
      }
    } catch (error) {
      // Silently fail for now; can be hooked to a toast later.
    }
  };

  return (
    <>
      <Head>
        <title>Policy Documents | BimaKavach</title>
        <meta name="description" content="" />
        <meta name="robots" content="noindex" />
      </Head>
      <main className={dashboardStyle.dashboardPage}>
        <DashboardHeader />
        <NavigationBar />
        <PoliciesOverview
          icon={<PolicyDocumentsIcon />}
          title="Policy Documents (BimaKavach)"
          description="Documents for policies managed by BimaKavach. Includes policy copies and related files."
          breadcrumbLabel="DOCUMENTS"
          backAction={{
            onClick: () => router.back(),
            icon: <ArrowLeft />,
            ariaLabel: "Back to documents",
          }}
          metrics={[
            { label: "New", value: policyNewDocumentsCount },
            { label: "Total", value: policyDocumentsCount },
            { label: "Expiring Soon", value: policyExpiringSoonCount },
          ]}
          actions={[
            {
              label: "Talk to an Expert",
              variant: "outline",
              modalType: "contact-support",
            },
          ]}
        />
        <PoliciesContainer
          items={readablePolicyDocuments}
          actionLabel="Download"
          onAction={handleDownloadPolicyCopy}
          showPolicyCopyDownload={false}
        />
      </main>
    </>
  );
}
