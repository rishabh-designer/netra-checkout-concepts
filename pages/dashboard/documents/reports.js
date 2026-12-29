import React, { useContext, useEffect, useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";

import dashboardStyle from "../DashboardPage.module.css";
import DashboardHeader from "@/component/new-components/DashboardHeader";
import NavigationBar from "@/component/new-components/NavigationBar";
import PoliciesOverview from "@/component/new-components/PoliciesOverview";
import ReportDocumentsContainer from "@/component/new-components/ReportDocumentsContainer";
import ArrowLeft from "@/component/v3/Icons/ArrowLeft";
import ReportDocumentsIcon from "@/pages/dashboard/components/Icons/ReportDocumentsIcon";
import {
  getBimaNetraReportHtml,
  getBimaNetraReports,
} from "@/services/bimaNetraService";
import StateContext from "@/StateContext";
import {
  MIXPANEL_EVENTS,
  trackDashboardCta,
} from "@/utils/analytics/mixpanel";

export default function ReportDocuments() {
  const router = useRouter();
  const { currentClient } = useContext(StateContext);
  const [rows, setRows] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState("");

  useEffect(() => {
    let mounted = true;
    const client =
      typeof window !== "undefined"
        ? JSON.parse(sessionStorage.getItem("currentClient") || "null")
        : null;

    if (!client) {
      router.push("/dashboard/login");
      return () => {
        mounted = false;
      };
    }

    trackDashboardCta(MIXPANEL_EVENTS.REPORT_DOCUMENTS_PAGE_VISITED, {
      user_id: client.id,
    });

    (async () => {
      try {
        const reports = await getBimaNetraReports();
        if (!mounted) return;
        setRows(
          (Array.isArray(reports) ? reports : []).map((report) => ({
            ...report,
            companyName: report?.company?.companyName || "-",
            reportName: report?.auditTitle || "Cyber Risk Report",
            documentUrl: report?.reportUrl || "",
          })),
        );
      } catch (error) {
        if (mounted) setRows([]);
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [router]);

  const handleDownload = async (row) => {
    if (!row?.id) return;
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    setDownloadingId(row.id);
    try {
      const report = await getBimaNetraReportHtml(row.id);
      if (!report?.html) {
        printWindow.close();
        return;
      }
      trackDashboardCta(MIXPANEL_EVENTS.DOWNLOAD_DOCUMENTS_CTA_CLICKED, {
        user_id: currentClient?.id,
        "page url": router.asPath || router.pathname,
        document_type: row?.reportName || "Report Document",
      });
      printWindow.onload = () => {
        printWindow.focus();
        printWindow.print();
      };
      printWindow.document.open();
      printWindow.document.write(report.html);
      printWindow.document.close();
    } catch (error) {
      printWindow.close();
    } finally {
      setDownloadingId("");
    }
  };

  return (
    <>
      <Head>
        <title>Report Documents | BimaKavach</title>
        <meta name="description" content="" />
        <meta name="robots" content="noindex" />
      </Head>
      <main className={dashboardStyle.dashboardPage}>
        <DashboardHeader />
        <NavigationBar />
        <PoliciesOverview
          icon={<ReportDocumentsIcon />}
          title="Your Report Documents"
          description="View and download all your report documents in one place"
          breadcrumbLabel="DOCUMENTS"
          backAction={{
            onClick: () => router.back(),
            icon: <ArrowLeft />,
            ariaLabel: "Back to documents",
          }}
          metrics={[]}
          actions={[
            {
              label: "Talk to an Expert",
              variant: "outline",
              modalType: "contact-support",
            },
          ]}
        />
        <ReportDocumentsContainer
          documents={rows}
          isLoading={isLoading}
          onDownload={handleDownload}
          downloadingId={downloadingId}
          internalScroll
        />
      </main>
    </>
  );
}
