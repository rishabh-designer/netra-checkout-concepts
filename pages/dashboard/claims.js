import React, { useContext, useEffect, useMemo, useState } from "react";
import Head from "next/head";
import { hasPermission, PERMISSION } from "@/utils";

import dayjs from "dayjs";
import "dayjs/locale/en-gb";

import StateContext from "@/StateContext";
import DashboardContext from "@/ContextAPI/DashboardContext";
import { useRouter } from "next/router";
import {
  downloadFile,
  getPolicyClaimByUserId,
} from "@/services/dashboardService";

import DashboardHeader from "@/component/new-components/DashboardHeader";
import NavigationBar from "@/component/new-components/NavigationBar";
import ClaimsDeclarationContainer from "@/component/new-components/ClaimsDeclarationContainer";
import ClaimsContainer from "@/component/new-components/ClaimsContainer";
import PoliciesOverview from "@/component/new-components/PoliciesOverview";
import DashboardPermissionGate from "@/component/auth/DashboardPermissionGate";
import FileNewClaimModal from "@/component/new-components/FileNewClaimModal";
import ClaimFileThankModal from "@/component/new-components/ClaimFileThankModal";
import {
  MIXPANEL_EVENTS,
  trackDashboardCta,
} from "@/utils/analytics/mixpanel";

import dashboardStyle from "./DashboardPage.module.css";

export default function Claims() {
  const router = useRouter();
  const [requestDataList, setRequestDataList] = useState([]);
  const {
    currentClient,
    setCurrentClient,
    setCurrentClientId,
    businessSelectValue,
    currentCompanyPermission,
  } = useContext(StateContext);
  const { userPolicyList, fetchUserPolicy } = useContext(DashboardContext);
  const [showClaimFileThank, setShowClaimFileThank] = useState(false);
  const [latestClaimTrackingId, setLatestClaimTrackingId] = useState("");
  const [isListLoading, setListLoading] = useState(true);
  const [isClaimModalOpen, setIsClaimModalOpen] = useState(false);
  const [selectedDraftClaim, setSelectedDraftClaim] = useState(null);

  const canAccessPage =
    hasPermission(currentCompanyPermission, PERMISSION.CLAIM_PAGE) &&
    hasPermission(currentCompanyPermission, PERMISSION.READ_CLAIM);

  useEffect(() => {
    if (!canAccessPage) return;
    const client = JSON.parse(sessionStorage.getItem("currentClient"));
    if (!client) {
      router.push("/dashboard/login");
      return;
    }

    setCurrentClient(client);
    setCurrentClientId(client.id);
    trackDashboardCta(MIXPANEL_EVENTS.CLAIM_PAGE_VISITED, {
      user_id: client.id,
    });

    if (client?.id) {
      getRequestListAPI(client.id);
      if (userPolicyList.length === 0) {
        fetchUserPolicy(client.id, businessSelectValue.value);
      }
    }

    setCurrentClient(client);
    setCurrentClientId(client.id);

    if (client?.id) {
      getRequestListAPI(client.id);
      if (userPolicyList.length === 0) {
        fetchUserPolicy(client.id, "0");
      }
    }
  }, [canAccessPage]);

  const handleShowClaimFileThank = () => setShowClaimFileThank(true);

  const handleCloseClaimFileThank = (value) => {
    setShowClaimFileThank(false);
    setLatestClaimTrackingId("");
    const client = JSON.parse(sessionStorage.getItem("currentClient"));
    if (client?.id) getRequestListAPI(client.id);
  };

  const handleClaimModalClose = () => {
    setIsClaimModalOpen(false);
    setSelectedDraftClaim(null);
    const client = JSON.parse(sessionStorage.getItem("currentClient"));
    if (client?.id) {
      getRequestListAPI(client.id);
    }
  };

  const getRequestListAPI = async (currentClientId) => {
    setListLoading(true);
    const data = await getPolicyClaimByUserId({
      userId: currentClientId,
      companyId: "0",
    });
    setListLoading(false);
    setRequestDataList(data);
  };

  const handleClaimAction = async (claim) => {
    const status = String(claim?.status || "").toLowerCase();
    const fileUrl = String(claim?.file_url || "").trim();

    if (
      (status.includes("approved") ||
        status.includes("completed") ||
        status.includes("settled")) &&
      fileUrl
    ) {
      try {
        const res = await downloadFile(fileUrl);
        window.open(res?.imageUrl || fileUrl, "_blank", "noopener,noreferrer");
      } catch (error) {
        console.error("Failed to download claim document", error);
      }
      return;
    }

    if (status === "draft" || status === "info required") {
      setSelectedDraftClaim(claim);
      setIsClaimModalOpen(true);
      return;
    }
  };

  const getCompanyId = (item) =>
    item?.policy?.companyDetails?.company_id ??
    item?.policy?.companyDetails?.companyId ??
    item?.policy?.companyDetails?.id ??
    item?.policy?.company_id ??
    item?.policy?.companyId ??
    item?.company_id ??
    item?.companyId;

  const getPolicyCompanyId = (policy) =>
    policy?.companyDetails?.company_id ??
    policy?.companyDetails?.companyId ??
    policy?.companyDetails?.id ??
    policy?.company_id ??
    policy?.companyId ??
    policy?.company?.id;

  const writableClaimCompanyIds = useMemo(() => {
    const companies = Array.isArray(currentClient?.companies)
      ? currentClient.companies
      : [];

    return new Set(
      companies
        .filter((company) =>
          hasPermission(company, PERMISSION.WRITE_CLAIM),
        )
        .map((company) => String(company?.id)),
    );
  }, [currentClient?.companies]);

  const canWriteClaim = useMemo(() => {
    const selectedCompanyId = String(businessSelectValue?.value || "");
    if (!selectedCompanyId || selectedCompanyId === "0") {
      return writableClaimCompanyIds.size > 0;
    }

    return hasPermission(currentCompanyPermission, PERMISSION.WRITE_CLAIM);
  }, [
    businessSelectValue?.value,
    currentCompanyPermission,
    writableClaimCompanyIds,
  ]);

  const writableClaimPolicies = useMemo(() => {
    const selectedCompanyId = String(businessSelectValue?.value || "");
    const policies = Array.isArray(userPolicyList) ? userPolicyList : [];

    if (!selectedCompanyId || selectedCompanyId === "0") {
      return policies.filter((policy) =>
        writableClaimCompanyIds.has(String(getPolicyCompanyId(policy) ?? "")),
      );
    }

    if (!hasPermission(currentCompanyPermission, PERMISSION.WRITE_CLAIM)) {
      return [];
    }

    return policies.filter(
      (policy) =>
        String(getPolicyCompanyId(policy) ?? "") === selectedCompanyId,
    );
  }, [
    businessSelectValue?.value,
    currentCompanyPermission,
    userPolicyList,
    writableClaimCompanyIds,
  ]);

  const companyFilteredClaims = useMemo(() => {
    const selectedCompanyId = businessSelectValue?.value;
    if (!selectedCompanyId || selectedCompanyId === "0") return requestDataList;
    return requestDataList.filter(
      (item) => String(getCompanyId(item) ?? "") === String(selectedCompanyId),
    );
  }, [businessSelectValue?.value, requestDataList]);

  const claimMetrics = useMemo(() => {
    let activeCount = 0;
    let settledCount = 0;

    companyFilteredClaims.forEach((item) => {
      if (!item?.raisedByClient) return;
      const status = String(item?.status || "").toLowerCase();
      if (
        status.includes("settled") ||
        status.includes("approved") ||
        status.includes("completed")
      ) {
        settledCount += 1;
      } else {
        activeCount += 1;
      }
    });

    return {
      active: activeCount,
      settled: settledCount,
    };
  }, [companyFilteredClaims]);

  return (
    <>
      <Head>
        <title>Claims | BimaKavach</title>
        <meta name="description" content="" />
        <meta name="robots" content="noindex" />
      </Head>
      <main className={dashboardStyle.dashboardPage}>
        <DashboardHeader />
        <NavigationBar />
        <DashboardPermissionGate
          activeMenu={PERMISSION.CLAIM_PAGE}
          readPermission={PERMISSION.READ_CLAIM}
        >
          <PoliciesOverview
            title="Track Your Claims"
            description="Stay on top of your claims and track every update easily"
            breadcrumbLabel="CLAIMS"
            metrics={[
              { label: "Active", value: claimMetrics.active },
              { label: "Settled", value: claimMetrics.settled },
            ]}
            actions={[
              ...(canWriteClaim
                ? [
                    {
                      label: "File a Claim",
                      onClick: () => {
                        trackDashboardCta(
                          MIXPANEL_EVENTS.CLAIM_REQUEST_CTA_CLICKED,
                          {
                            user_id: currentClient?.id,
                            from: "claim_page",
                          },
                        );
                        setSelectedDraftClaim(null);
                        setIsClaimModalOpen(true);
                      },
                    },
                  ]
                : []),
              {
                label: "Talk to an Expert",
                variant: "outline",
                modalType: "contact-support",
              },
            ]}
          />

          {isListLoading ? null : requestDataList.length == 0 ? (
            <ClaimsDeclarationContainer />
          ) : (
            <ClaimsContainer
              claims={requestDataList}
              companyIdFilter={businessSelectValue?.value}
              isLoading={isListLoading}
              internalScroll
              onClaimAction={handleClaimAction}
            />
          )}
        </DashboardPermissionGate>

        <FileNewClaimModal
          show={isClaimModalOpen}
          handleClose={handleClaimModalClose}
          title="Tell Us What Happened"
          userPolicyList={writableClaimPolicies}
          businessSelectValue={businessSelectValue}
          hasPermission={canWriteClaim}
          initialDraftClaim={selectedDraftClaim}
          flowType={
            String(selectedDraftClaim?.status || "").toLowerCase() ===
            "info required"
              ? "reinfo"
              : "default"
          }
          submitAction={
            String(selectedDraftClaim?.status || "").toLowerCase() ===
            "info required"
              ? "User Updates"
              : "Submit"
          }
          onSuccess={({ trackingId } = {}) => {
            setIsClaimModalOpen(false);
            setSelectedDraftClaim(null);
            setLatestClaimTrackingId(trackingId || "");
            const client = JSON.parse(sessionStorage.getItem("currentClient"));
            if (client?.id) {
              getRequestListAPI(client.id);
            }
            handleShowClaimFileThank();
          }}
        />

        <ClaimFileThankModal
          show={showClaimFileThank}
          handleClose={handleCloseClaimFileThank}
          trackingId={latestClaimTrackingId}
          actionClick={() => {
            trackDashboardCta(MIXPANEL_EVENTS.CLAIM_REQUEST_CTA_CLICKED, {
              user_id: currentClient?.id,
              from: "claim_page",
            });
            setShowClaimFileThank(false);
            setIsClaimModalOpen(true);
          }}
        />
      </main>
    </>
  );
}
