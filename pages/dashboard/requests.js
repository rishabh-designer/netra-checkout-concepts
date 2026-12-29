import React, { useContext, useEffect, useMemo, useState } from "react";
import Head from "next/head";
import { hasPermission, PERMISSION } from "@/utils";
import { useRouter } from "next/router";
import {
  downloadFile,
  getPolicyRequestByUserId,
} from "@/services/dashboardService";
import StateContext from "@/StateContext";
import DashboardContext from "@/ContextAPI/DashboardContext";

import DashboardHeader from "@/component/new-components/DashboardHeader";
import NavigationBar from "@/component/new-components/NavigationBar";
import PoliciesOverview from "@/component/new-components/PoliciesOverview";
import DashboardPermissionGate from "@/component/auth/DashboardPermissionGate";
import RequestsDeclarationContainer from "@/component/new-components/RequestsDeclarationContainer";
import RequestsContainer from "@/component/new-components/RequestsContainer";
import ClaimsDeclarationContainer from "@/component/new-components/ClaimsDeclarationContainer";
import FileNewRequestModal from "@/component/new-components/FileNewRequestModal";
import RequestFileThankModal from "@/component/new-components/ClaimRequestThankModal";
import {
  MIXPANEL_EVENTS,
  trackDashboardCta,
} from "@/utils/analytics/mixpanel";

import dashboardStyle from "./DashboardPage.module.css";

const getMarineDeclarationFlag = (policy) => {
  const product = policy?.product_data?.product || policy?.product_data;
  return (
    product?.is_marnie_declaration === true ||
    product?.is_marine_declaration === true ||
    product?.is_declarations_exist !== false
  );
};

export default function Requests() {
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
  const [showClaimRequestThank, setShowClaimRequestThank] = useState(false);
  const [latestRequestTrackingId, setLatestRequestTrackingId] = useState("");
  const [isListLoading, setListLoading] = useState(true);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [selectedDraftRequest, setSelectedDraftRequest] = useState(null);

  const canAccessPage =
    hasPermission(currentCompanyPermission, PERMISSION.REQUEST_PAGE) &&
    hasPermission(currentCompanyPermission, PERMISSION.READ_REQUEST);

  useEffect(() => {
    if (!canAccessPage) return;
    const client = JSON.parse(sessionStorage.getItem("currentClient"));
    if (!client) {
      router.push("/dashboard/login");
      return;
    }

    setCurrentClient(client);
    setCurrentClientId(client.id);
    trackDashboardCta(MIXPANEL_EVENTS.REQUEST_PAGE_VISITED, {
      user_id: client.id,
    });

    if (client?.id) {
      getRequestListAPI(client.id, businessSelectValue?.value || "0");
      if (userPolicyList.length === 0) {
        fetchUserPolicy(client.id, "0");
      }
    }
  }, [canAccessPage]);

  useEffect(() => {
    if (!canAccessPage) return;
    const client = JSON.parse(sessionStorage.getItem("currentClient"));
    if (client?.id) {
      getRequestListAPI(client.id, businessSelectValue?.value || "0");
    }
  }, [businessSelectValue?.value, canAccessPage]);

  const handleCloseClaimRequestThank = () => {
    setShowClaimRequestThank(false);
    setLatestRequestTrackingId("");
    const client = JSON.parse(sessionStorage.getItem("currentClient"));
    if (client?.id)
      getRequestListAPI(client.id, businessSelectValue?.value || "0");
  };

  const handleShowClaimRequestThank = () => setShowClaimRequestThank(true);

  const handleRequestModalClose = () => {
    setIsRequestModalOpen(false);
    setSelectedDraftRequest(null);
    const client = JSON.parse(sessionStorage.getItem("currentClient"));
    if (client?.id) {
      getRequestListAPI(client.id, businessSelectValue?.value || "0");
    }
  };

  const getRequestListAPI = async (currentClientId, companyId = "0") => {
    setListLoading(true);
    const data = await getPolicyRequestByUserId({
      userId: currentClientId,
      companyId,
    });
    setListLoading(false);
    setRequestDataList(data);
  };

  const handleRequestAction = async (request) => {
    const status = String(request?.status || "").toLowerCase();
    const fileUrl = String(request?.file_url || "").trim();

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
        console.error("Failed to download request document", error);
      }
      return;
    }

    if (status === "draft" || status === "info required") {
      setSelectedDraftRequest(request);
      setIsRequestModalOpen(true);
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

  const companyFilteredRequests = useMemo(() => {
    const selectedCompanyId = businessSelectValue?.value;
    if (!selectedCompanyId || selectedCompanyId === "0") return requestDataList;
    return requestDataList.filter(
      (item) => String(getCompanyId(item) ?? "") === String(selectedCompanyId),
    );
  }, [businessSelectValue?.value, requestDataList]);

  const requestMetrics = useMemo(() => {
    let settledCount = 0;
    const filtered = companyFilteredRequests.filter(
      (item) => item?.raisedByClient,
    );
    filtered.forEach((item) => {
      const status = String(item?.status || "").toLowerCase();
      if (
        status.includes("settled") ||
        status.includes("approved") ||
        status.includes("completed")
      ) {
        settledCount += 1;
      }
    });
    return {
      total: filtered.length,
      settled: settledCount,
    };
  }, [companyFilteredRequests]);

  const getPolicyCompanyId = (policy) =>
    policy?.companyDetails?.company_id ??
    policy?.companyDetails?.companyId ??
    policy?.companyDetails?.id ??
    policy?.company_id ??
    policy?.companyId ??
    policy?.company?.id;

  const writableRequestCompanyIds = useMemo(() => {
    const companies = Array.isArray(currentClient?.companies)
      ? currentClient.companies
      : [];

    return new Set(
      companies
        .filter((company) =>
          hasPermission(company, PERMISSION.WRITE_REQUEST),
        )
        .map((company) => String(company?.id)),
    );
  }, [currentClient?.companies]);

  const canWriteRequest = useMemo(() => {
    const selectedCompanyId = String(businessSelectValue?.value || "");
    if (!selectedCompanyId || selectedCompanyId === "0") {
      return writableRequestCompanyIds.size > 0;
    }

    return hasPermission(currentCompanyPermission, PERMISSION.WRITE_REQUEST);
  }, [
    businessSelectValue?.value,
    currentCompanyPermission,
    writableRequestCompanyIds,
  ]);

  const writableRequestPolicies = useMemo(() => {
    const selectedCompanyId = String(businessSelectValue?.value || "");
    const policies = Array.isArray(userPolicyList) ? userPolicyList : [];

    if (!selectedCompanyId || selectedCompanyId === "0") {
      return policies.filter((policy) =>
        writableRequestCompanyIds.has(
          String(getPolicyCompanyId(policy) ?? ""),
        ),
      );
    }

    if (!hasPermission(currentCompanyPermission, PERMISSION.WRITE_REQUEST)) {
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
    writableRequestCompanyIds,
  ]);

  const hasMarineDeclarationPolicy = useMemo(() => {
    const selectedCompanyId = businessSelectValue?.value;
    const filteredPolicies =
      !selectedCompanyId || selectedCompanyId === "0"
        ? userPolicyList
        : userPolicyList.filter(
            (policy) =>
              String(getPolicyCompanyId(policy) ?? "") ===
              String(selectedCompanyId),
          );

    return filteredPolicies.some((policy) => getMarineDeclarationFlag(policy));
  }, [businessSelectValue?.value, userPolicyList]);

  return (
    <>
      <Head>
        <title>Requests/Endorsements | BimaKavach</title>
        <meta name="description" content="" />
        <meta name="robots" content="noindex" />
      </Head>
      <main className={dashboardStyle.dashboardPage}>
        <DashboardHeader />
        <NavigationBar />
        <DashboardPermissionGate
          activeMenu={PERMISSION.REQUEST_PAGE}
          readPermission={PERMISSION.READ_REQUEST}
        >
          <PoliciesOverview
            title="Your Insurance Requests"
            description="All your insurance requests, organised and easy to manage"
            breadcrumbLabel="REQUESTS"
            metrics={[
              { label: "Total Requests", value: requestMetrics.total },
              { label: "Completed", value: requestMetrics.settled },
            ]}
            actions={[
              ...(canWriteRequest
                ? [
                    {
                      label: "Raise Request",
                      onClick: () => {
                        trackDashboardCta(
                          MIXPANEL_EVENTS.REQUEST_CTA_CLICKED,
                          {
                            user_id: currentClient?.id,
                            from: "request_page",
                          },
                        );
                        setSelectedDraftRequest(null);
                        setIsRequestModalOpen(true);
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

          {isListLoading ? null : hasMarineDeclarationPolicy ? (
            <RequestsDeclarationContainer
              isHorizontal={true}
              onMarineDeclarationClick={() =>
                {
                  trackDashboardCta(
                    MIXPANEL_EVENTS.MARINE_DECLARATION_CTA_CLICKED,
                    {
                      user_id: currentClient?.id,
                    },
                  );
                  router.push("/dashboard/documents/marine-declartion");
                }
              }
            />
          ) : null}

          {isListLoading ? null : requestDataList.length == 0 ? (
            <ClaimsDeclarationContainer
              emptyTitle="No requests yet"
              emptyDescription="You're all caught up for now. When you need to raise a request, you can start it from here."
            />
          ) : (
            <RequestsContainer
              requests={requestDataList}
              companyIdFilter={businessSelectValue?.value}
              isLoading={isListLoading}
              internalScroll
              onRequestAction={handleRequestAction}
            />
          )}
        </DashboardPermissionGate>

        <FileNewRequestModal
          show={isRequestModalOpen}
          handleClose={handleRequestModalClose}
          title="Raise a New Request"
          userPolicyList={writableRequestPolicies}
          hasPermission={canWriteRequest}
          initialDraftRequest={selectedDraftRequest}
          flowType={
            String(selectedDraftRequest?.status || "").toLowerCase() ===
            "info required"
              ? "reinfo"
              : "default"
          }
          submitAction={
            String(selectedDraftRequest?.status || "").toLowerCase() ===
            "info required"
              ? "User Updates"
              : "Submit"
          }
          onSuccess={({ trackingId } = {}) => {
            setIsRequestModalOpen(false);
            setSelectedDraftRequest(null);
            setLatestRequestTrackingId(trackingId || "");
            const client = JSON.parse(sessionStorage.getItem("currentClient"));
            if (client?.id) {
              getRequestListAPI(client.id, businessSelectValue?.value || "0");
            }
            handleShowClaimRequestThank();
          }}
        />

        <RequestFileThankModal
          show={showClaimRequestThank}
          handleClose={handleCloseClaimRequestThank}
          trackingId={latestRequestTrackingId}
          actionClick={() => {
            trackDashboardCta(MIXPANEL_EVENTS.REQUEST_CTA_CLICKED, {
              user_id: currentClient?.id,
              from: "request_page",
            });
            setShowClaimRequestThank(false);
            setIsRequestModalOpen(true);
          }}
        />
      </main>
    </>
  );
}
