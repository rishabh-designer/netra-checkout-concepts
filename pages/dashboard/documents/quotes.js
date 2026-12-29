import React, { useContext, useEffect, useMemo, useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import dayjs from "dayjs";

import dashboardStyle from "../DashboardPage.module.css";
import DashboardHeader from "@/component/new-components/DashboardHeader";
import NavigationBar from "@/component/new-components/NavigationBar";
import PoliciesOverview from "@/component/new-components/PoliciesOverview";
import QuoteContainer from "@/component/new-components/QuoteContainer";
import ArrowLeft from "@/component/v3/Icons/ArrowLeft";
import QuoteDocumentsIcon from "@/pages/dashboard/components/Icons/QuoteDocumentsIcon";
import { downloadFile, getClientQuotes } from "@/services/dashboardService";
import {
  PERMISSION,
  hasDocumentPermissionForItem,
  popupOpenWithCheckingPermission,
} from "@/utils";
import StateContext from "@/StateContext";
import { getQuotesStatus } from "@/utils";

const normalizeFiles = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value.filter(Boolean).map(String);
  if (typeof value === "string") return [value];
  return [];
};

const WC_DETAIL_FIELDS = [
  {
    id: "occupancy",
    label: "Occupancy",
    leadSchemaName: "mx_occupancy",
  },
  {
    id: "skilled-no-of-workers",
    label: "No. of Skilled Workers",
    leadSchemaName: "mx_skilled_no_of_workers",
  },
  {
    id: "skilled-avg-monthly-salary",
    label: "Avg. Monthly Salary",
    leadSchemaName: "mx_skilled_avg_monthly_salary",
  },
];

const extractQuoteFileUrls = (quote) => {
  return [
    ...normalizeFiles(quote?.quotePdfUrl),
    ...normalizeFiles(quote?.quote_pdf_url),
    ...normalizeFiles(quote?.pdfUrl),
    ...normalizeFiles(quote?.pdf_url),
    ...normalizeFiles(quote?.quoteFileUrl),
    ...normalizeFiles(quote?.quote_file_url),
  ];
};

const parseAnswerText = (answerText) => {
  if (!answerText) return "";
  if (Array.isArray(answerText)) {
    return answerText.filter(Boolean).map(String).join(", ");
  }
  if (typeof answerText === "number") return String(answerText);
  try {
    const parsed = JSON.parse(answerText);
    if (Array.isArray(parsed)) {
      return parsed.filter(Boolean).map(String).join(", ");
    }
    if (typeof parsed === "string") return parsed;
    if (typeof parsed === "number") return String(parsed);
    if (parsed && typeof parsed === "object") return parsed?.imageUrl || "";
    return "";
  } catch {
    return String(answerText).replace(/^"+|"+$/g, "");
  }
};

const getAnswerByLeadSchemaName = (answers, leadSchemaName) =>
  parseAnswerText(
    answers.find(
      (item) => item?.question?.leadSchemaName === leadSchemaName,
    )?.answerText,
  ) || "-";

export default function QuoteDocuments() {
  const router = useRouter();
  const { currentClient, currentCompanyPermission, businessSelectValue } =
    useContext(StateContext);
  const [quoteDocuments, setQuoteDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const resolvedClient = useMemo(() => {
    const sessionClient =
      typeof window !== "undefined"
        ? JSON.parse(sessionStorage.getItem("currentClient") || "null")
        : null;
    return currentClient?.id ? currentClient : sessionClient;
  }, [currentClient]);

  useEffect(() => {
    let cancelled = false;

    const sessionClient =
      typeof window !== "undefined"
        ? JSON.parse(sessionStorage.getItem("currentClient") || "null")
        : null;
    const userId = currentClient?.id || sessionClient?.id;
    const companyId = businessSelectValue?.value || "0";

    if (!userId) {
      setIsLoading(false);
      return;
    }

    async function loadQuotes() {
      setIsLoading(true);
      try {
        const data = await getClientQuotes({ userId, companyId });
        const quotes = Array.isArray(data) ? data : [];

        const mapped = quotes
          .map((quote) => {
            const quoteItems = Array.isArray(quote?.quoteItems) ? quote.quoteItems : [];
            const fileUrls = extractQuoteFileUrls(quote);
            const answers = Array.isArray(quote?.form?.questionAnswers)
              ? quote.form.questionAnswers
              : [];
            const findByType = (type) =>
              answers.find((item) => String(item?.optionType) === type)?.answerText;
            const isWCProduct = quote?.product?.shortName === "WC";
            const defaultDetails = [
              {
                id: "limit-of-liability",
                label: "Coverage",
                value: parseAnswerText(findByType("limitOfLiability")) || "-",
              },
              {
                id: "industry",
                label: "Industry",
                value: parseAnswerText(findByType("industry")) || "-",
              },
              {
                id: "annual-turnover",
                label: "Annual Turnover",
                value: parseAnswerText(findByType("annualTurnover")) || "-",
              },
            ];
            const wcDetails = WC_DETAIL_FIELDS.map((field) => ({
              id: field.id,
              label: field.label,
              value: getAnswerByLeadSchemaName(answers, field.leadSchemaName),
            }));
            const details = isWCProduct ? wcDetails : defaultDetails;
            return {
              id:
                quote?.id ||
                quote?.quote_uuid ||
                quote?.quote_item_uuid ||
                `${quote?.companyName || "quote"}-${quote?.product?.id || ""}`,
              quoteFileUrls: fileUrls,
              quoteFileUploadDate: quote?.updatedAt || quote?.createdAt || null,
              quoteUuid: quote?.quote_uuid || quote?.quote_item_uuid || String(quote?.id || "-"),
              companyId: quote?.company_id || null,
              companyName: quote?.companyName || "-",
              title: quote?.product?.name || "Quote",
              icon: quote?.product?.image || "/SDT_icon.svg",
              quoteItems: quoteItems.map((item, index) => ({
                id: item?.id || `${quote?.id || "quote"}-${index}`,
                insurerName: item?.insurerFullName || item?.insurerName || "-",
                insurerImage: item?.insurerImage || null,
                premium: Number(item?.premium ?? 0),
              })).filter((item) => item.premium > 0),
              details,
              limitLiability: defaultDetails[0].value,
              industry: defaultDetails[1].value,
              turnover: defaultDetails[2].value,
              statusType: getQuotesStatus(quote),
              updatedAt: quote?.updatedAt || quote?.createdAt || null,
            };
          })
          .filter((quote) => quote.quoteFileUrls.length > 0);

        if (!cancelled) {
          setQuoteDocuments(mapped);
        }
      } catch (error) {
        if (!cancelled) {
          setQuoteDocuments([]);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadQuotes();
    return () => {
      cancelled = true;
    };
  }, [businessSelectValue?.value, currentClient?.id]);

  const readableQuoteDocuments = useMemo(
    () =>
      quoteDocuments.filter((item) =>
        hasDocumentPermissionForItem({
          currentClient: resolvedClient,
          currentCompanyPermission,
          item,
          permissionKey: PERMISSION.READ_QUOTE_FILE,
        }),
      ),
    [resolvedClient, currentCompanyPermission, quoteDocuments],
  );

  const metrics = useMemo(() => {
    const now = dayjs();
    const isWithinLast7Days = (value) => {
      if (!value) return false;
      const parsed = dayjs(value);
      if (!parsed.isValid()) return false;
      const diffDays = now.diff(parsed, "day");
      return diffDays >= 0 && diffDays <= 7;
    };

    return {
      total: readableQuoteDocuments.length,
      new: readableQuoteDocuments.filter((item) => isWithinLast7Days(item.quoteFileUploadDate))
        .length,
      expiringSoon: readableQuoteDocuments.filter((item) => item.statusType === "expired").length,
    };
  }, [readableQuoteDocuments]);

  const handleDownloadQuoteFile = async (item) => {
    const fileUrl = item?.quoteFileUrls?.[0];
    if (
      !fileUrl ||
      !hasDocumentPermissionForItem({
        currentClient: resolvedClient,
        currentCompanyPermission,
        item,
        permissionKey: PERMISSION.READ_QUOTE_FILE,
      })
    ) {
      return;
    }
    try {
      const res = await downloadFile(fileUrl);
      if (res?.imageUrl) {
        popupOpenWithCheckingPermission(res.imageUrl);
      }
    } catch (error) {
      // Keep silent to match existing dashboard behavior.
    }
  };

  return (
    <>
      <Head>
        <title>Quote Documents | BimaKavach</title>
        <meta name="description" content="" />
        <meta name="robots" content="noindex" />
      </Head>
      <main className={dashboardStyle.dashboardPage}>
        <DashboardHeader />
        <NavigationBar />
        <PoliciesOverview
          icon={<QuoteDocumentsIcon />}
          title="Your Quote Documents"
          description="View and download all your quote documents in one place"
          breadcrumbLabel="DOCUMENTS"
          backAction={{
            onClick: () => router.back(),
            icon: <ArrowLeft />,
            ariaLabel: "Back to documents",
          }}
          metrics={[
            { label: "New", value: metrics.new },
            { label: "Total", value: metrics.total },
            { label: "Expiring Soon", value: metrics.expiringSoon },
          ]}
          actions={[
            {
              label: "Talk to an Expert",
              variant: "outline",
              modalType: "contact-support",
            },
          ]}
        />
        <QuoteContainer
          items={readableQuoteDocuments}
          isLoading={isLoading}
          onAction={handleDownloadQuoteFile}
          forceGridView
        />
      </main>
    </>
  );
}
