import React, { useContext, useEffect, useMemo, useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";

import dashboardStyle from "../DashboardPage.module.css";
import DashboardHeader from "@/component/new-components/DashboardHeader";
import NavigationBar from "@/component/new-components/NavigationBar";
import PoliciesOverview from "@/component/new-components/PoliciesOverview";
import ComplianceDocumentsContainer from "@/component/new-components/ComplianceDocumentsContainer";
import ArrowLeft from "@/component/v3/Icons/ArrowLeft";
import ComplianceDocumentsIcon from "@/pages/dashboard/components/Icons/ComplianceDocumentsIcon";
import {
  downloadFile,
  getComplianceDocumentsByCompanies,
} from "@/services/dashboardService";
import StateContext from "@/StateContext";
import {
  hasDocumentPermissionForItem,
  popupOpenWithCheckingPermission,
  resolveDocumentReadPermission,
} from "@/utils";
import {
  MIXPANEL_EVENTS,
  trackDashboardCta,
} from "@/utils/analytics/mixpanel";

const getComplianceDocumentLabel = (documentName) => {
  const normalizedName = String(documentName || "").trim().toUpperCase();

  if (normalizedName === "GST") {
    return "GST Certificate";
  }

  if (normalizedName === "PAN") {
    return "PAN Card";
  }

  return documentName;
};

export default function ComplianceDocuments() {
  const router = useRouter();
  const { currentClient, currentCompanyPermission } = useContext(StateContext);
  const [rows, setRows] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState("");
  const resolvedClient = useMemo(() => {
    const sessionClient =
      typeof window !== "undefined"
        ? JSON.parse(sessionStorage.getItem("currentClient") || "null")
        : null;
    return currentClient?.id ? currentClient : sessionClient;
  }, [currentClient]);

  useEffect(() => {
    const client =
      typeof window !== "undefined"
        ? JSON.parse(sessionStorage.getItem("currentClient") || "null")
        : null;

    if (!client) {
      router.push("/dashboard/login");
      return;
    }

    const companies = Array.isArray(client?.companies) ? client.companies : [];
    trackDashboardCta(MIXPANEL_EVENTS.COMPLIANCE_DOCUMENTS_PAGE_VISITED, {
      user_id: client.id,
    });

    let cancelled = false;
    async function loadData() {
      setIsLoading(true);
      try {
        const data = await getComplianceDocumentsByCompanies({ companies });
        if (!cancelled) {
          setRows(
            Array.isArray(data)
              ? data.map((item) => ({
                  ...item,
                  documentName: getComplianceDocumentLabel(item?.documentName),
                }))
              : [],
          );
        }
      } catch (error) {
        if (!cancelled) {
          setRows([]);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadData();
    return () => {
      cancelled = true;
    };
  }, [router]);

  const readableRows = useMemo(
    () =>
      rows.filter((row) =>
        hasDocumentPermissionForItem({
          currentClient: resolvedClient,
          currentCompanyPermission,
          item: row,
          permissionKey: resolveDocumentReadPermission(row),
        }),
      ),
    [resolvedClient, currentCompanyPermission, rows],
  );

  const handleDownload = async (row) => {
    if (
      !row?.documentUrl ||
      !hasDocumentPermissionForItem({
        currentClient: resolvedClient,
        currentCompanyPermission,
        item: row,
        permissionKey: resolveDocumentReadPermission(row),
      })
    ) {
      return;
    }
    setDownloadingId(row.id);
    try {
      const res = await downloadFile(row.documentUrl);
      if (res?.imageUrl) {
        trackDashboardCta(MIXPANEL_EVENTS.DOWNLOAD_DOCUMENTS_CTA_CLICKED, {
          user_id: resolvedClient?.id,
          policy_id: row?.policyId || "",
          "page url": router.asPath || router.pathname,
          document_type: row?.documentName || "Compliance Document",
        });
        popupOpenWithCheckingPermission(res.imageUrl);
      }
    } catch (error) {
      // Keep silent to match existing dashboard behavior.
    } finally {
      setDownloadingId("");
    }
  };

  const metrics = useMemo(() => {
    const companies = new Set(readableRows.map((item) => String(item.companyId))).size;
    return [
      { label: "Companies", value: companies },
      { label: "Total Documents", value: readableRows.length },
      {
        label: "Document Types",
        value: new Set(readableRows.map((item) => item.documentName)).size,
      },
    ];
  }, [readableRows]);

  return (
    <>
      <Head>
        <title>Compliance Documents | BimaKavach</title>
        <meta name="description" content="" />
        <meta name="robots" content="noindex" />
      </Head>
      <main className={dashboardStyle.dashboardPage}>
        <DashboardHeader />
        <NavigationBar />
        <PoliciesOverview
          icon={<ComplianceDocumentsIcon />}
          title="Your Compliance Documents"
          description="View and download all your compliance documents"
          breadcrumbLabel="DOCUMENTS"
          backAction={{
            onClick: () => router.back(),
            icon: <ArrowLeft />,
            ariaLabel: "Back to documents",
          }}
          metrics={metrics}
          actions={[
            {
              label: "Talk to an Expert",
              variant: "outline",
              modalType: "contact-support",
            },
          ]}
        />
        <ComplianceDocumentsContainer
          documents={readableRows}
          isLoading={isLoading}
          onDownload={handleDownload}
          downloadingId={downloadingId}
          internalScroll
        />
      </main>
    </>
  );
}
