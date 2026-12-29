import React, { useContext, useMemo, useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import dayjs from "dayjs";

import dashboardStyle from "../DashboardPage.module.css";
import DashboardHeader from "@/component/new-components/DashboardHeader";
import NavigationBar from "@/component/new-components/NavigationBar";
import PoliciesOverview from "@/component/new-components/PoliciesOverview";
import DashboardTable, {
  StatusBadge,
} from "@/component/new-components/DashboardTable";
import ButtonItem from "@/component/v3/Button";
import ArrowLeft from "@/component/v3/Icons/ArrowLeft";
import ArrowRight from "@/component/v3/Icons/ArrowRight";
import SelectDropdown from "@/component/v4/FormElements/SelectDropdown";
import EmptyIcon from "@/pages/dashboard/components/Icons/EmptyIcon";
import ActionDots from "@/pages/dashboard/components/Icons/ActionDots";
import ActionArrowDown from "@/pages/dashboard/components/Icons/ActionArrowDown";
import PolicyDocumentsIcon from "@/pages/dashboard/components/Icons/PolicyDocumentsIcon";
import DashboardContext from "@/ContextAPI/DashboardContext";
import MarineDeclarationModal from "@/component/new-components/PolicyDetails/MarineDeclarationModal";
import MarineDeclarationTableModal from "@/component/new-components/PolicyDetails/MarineDeclarationTableModal";
import {
  downloadFile,
  downloadMarineDeclarationTemplate,
} from "@/services/dashboardService";
import { popupOpenWithCheckingPermission } from "@/utils";

import containerStyles from "@/component/new-components/ClaimsContainer/ClaimsContainer.module.css";
import styles from "./MarineDeclartionPage.module.css";

const getMarineDeclarationFlag = (policy) => {
  const product = policy?.product_data?.product || policy?.product_data;
  return (
    product?.is_marnie_declaration === true ||
    product?.is_marine_declaration === true ||
    product?.is_declarations_exist !== false
  );
};

const periodMap = {
  monthly: [
    "1st Month",
    "2nd Month",
    "3rd Month",
    "4th Month",
    "5th Month",
    "6th Month",
    "7th Month",
    "8th Month",
    "9th Month",
    "10th Month",
    "11th Month",
    "12th Month",
  ],
  quarterly: ["1st quarter", "2nd quarter", "3rd quarter", "4th quarter"],
  "half-yearly": ["1st half", "2nd half"],
};

const periodMonths = {
  monthly: 1,
  quarterly: 3,
  "half-yearly": 6,
};

const normalize = (value) =>
  String(value || "")
    .trim()
    .toLowerCase();

const getPeriodIndex = (label, declarationType) => {
  const list = periodMap[declarationType] || [];
  const normalizedList = list.map((item) => normalize(item));
  const matchIndex = normalizedList.indexOf(normalize(label));
  return matchIndex === -1 ? null : matchIndex + 1;
};

const getCurrentPeriodIndex = (policyStartDate, declarationType) => {
  const startDate = policyStartDate ? dayjs(policyStartDate) : null;
  const today = dayjs();
  if (!startDate || !startDate.isValid()) return 0;
  const monthsSinceStart = today.diff(startDate, "month");
  if (monthsSinceStart < 0) return 0;
  const step = periodMonths[declarationType] || 1;
  return Math.floor(monthsSinceStart / step) + 1;
};

const getRowPhase = (row) => {
  if (!row.periodIndex || row.currentPeriodIndex === 0) return "future";
  if (row.periodIndex < row.currentPeriodIndex) return "past";
  if (row.periodIndex === row.currentPeriodIndex) return "current";
  return "future";
};

const getNextPendingDeclarationRow = (policy) => {
  const declarationType = policy?.declarationType;
  const currentPeriodIndex = getCurrentPeriodIndex(
    policy?.policyStartDate,
    declarationType,
  );
  const uploads = Array.isArray(policy?.declarationUploads)
    ? policy.declarationUploads
    : [];

  return uploads
    .map((upload, index) => ({
      id:
        upload?.id ||
        `${policy?.id || policy?.internalPolicyNumber || "policy"}-${
          upload?.declarationPeriod || index
        }`,
      declarationPeriod: upload?.declarationPeriod || "-",
      periodIndex: getPeriodIndex(upload?.declarationPeriod, declarationType),
      currentPeriodIndex,
      file: upload?.file || "",
      source: upload,
    }))
    .sort((a, b) => {
      const aIndex = a.periodIndex ?? Number.MAX_SAFE_INTEGER;
      const bIndex = b.periodIndex ?? Number.MAX_SAFE_INTEGER;
      if (aIndex !== bIndex) return aIndex - bIndex;
      return String(a.declarationPeriod).localeCompare(String(b.declarationPeriod));
    })
    .find((row) => {
      const phase = getRowPhase(row);
      return (phase === "past" || phase === "current") && !row.file;
    });
};

export default function MarineDeclartionDocuments() {
  const router = useRouter();
  const { userPolicyList, isUserPolicyLoading, fetchUserPolicy } =
    useContext(DashboardContext);
  const [isMarineTemplateLoading, setIsMarineTemplateLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isMobileSortOpen, setIsMobileSortOpen] = useState(false);
  const [selectedUploadRow, setSelectedUploadRow] = useState(null);
  const [selectedUploadPolicy, setSelectedUploadPolicy] = useState(null);
  const [selectedTablePolicy, setSelectedTablePolicy] = useState(null);

  const marinePolicies = useMemo(() => {
    return userPolicyList
      .filter((policy) => getMarineDeclarationFlag(policy))
      .map((policy) => {
        const uploads = Array.isArray(policy?.declarationUploads)
          ? policy.declarationUploads
          : [];
        const policyNumber =
          policy?.internalPolicyNumber || policy?.id || "-";
        const productName =
          policy?.product_data?.product?.name ||
          policy?.product_data?.name ||
          "-";
        const companyName = policy?.companyDetails?.companyName || "-";
        const declarationType = policy?.declarationType;
        const policyStartDate = policy?.policyStartDate;
        const currentPeriodIndex = getCurrentPeriodIndex(
          policyStartDate,
          declarationType,
        );

        const declarationRows = uploads.map((upload, index) => ({
          id:
            upload?.id ||
            `${policy?.id || policyNumber}-${upload?.declarationPeriod || index}`,
          declarationPeriod: upload?.declarationPeriod || "-",
          periodIndex: getPeriodIndex(upload?.declarationPeriod, declarationType),
          currentPeriodIndex,
          file: upload?.file || "",
          source: upload,
        }));

        const nonFutureRows = declarationRows.filter(
          (row) => getRowPhase(row) !== "future",
        );
        const hasOverdue = nonFutureRows.some(
          (row) => getRowPhase(row) === "past" && !row.file,
        );
        const currentRow = declarationRows.find(
          (row) => getRowPhase(row) === "current",
        );
        const allDueDeclarationsUploaded =
          nonFutureRows.length > 0 && nonFutureRows.every((row) => Boolean(row.file));

        let statusLabel = "Pending Submission";
        let statusTone = "statusPending";

        if (hasOverdue) {
          statusLabel = "Overdue";
          statusTone = "statusRejected";
        } else if (currentRow && !currentRow.file) {
          statusLabel = "Pending Submission";
          statusTone = "statusPending";
        } else if (currentRow && currentRow.file) {
          statusLabel = allDueDeclarationsUploaded ? "Completed" : "Submitted";
          statusTone = allDueDeclarationsUploaded
            ? "statusSettled"
            : "statusActive";
        } else if (allDueDeclarationsUploaded) {
          statusLabel = "Completed";
          statusTone = "statusSettled";
        }

        return {
          id: policy?.id || policyNumber,
          policy,
          policyId: policy?.id,
          policyNumber,
          productName,
          companyName,
          statusLabel,
          statusTone,
          declarationUploads: uploads,
        };
      });
  }, [userPolicyList]);

  const statusOptions = useMemo(
    () => [
      { name: "All", value: "all" },
      { name: "Completed", value: "Completed" },
      { name: "Pending Submission", value: "Pending Submission" },
      { name: "Overdue", value: "Overdue" },
    ],
    [],
  );

  const filteredRows = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return marinePolicies.filter((row) => {
      const matchesStatus =
        statusFilter === "all" ? true : row.statusLabel === statusFilter;

      if (!matchesStatus) return false;
      if (!query) return true;

      return (
        String(row.policyNumber || "")
          .toLowerCase()
          .includes(query) ||
        String(row.productName || "")
          .toLowerCase()
          .includes(query) ||
        String(row.companyName || "")
          .toLowerCase()
          .includes(query) ||
        String(row.statusLabel || "")
          .toLowerCase()
          .includes(query)
      );
    });
  }, [marinePolicies, searchTerm, statusFilter]);

  const metrics = useMemo(() => {
    return [
      { label: "Policies", value: marinePolicies.length },
      {
        label: "Completed",
        value: marinePolicies.filter((item) => item.statusLabel === "Completed").length,
      },
      {
        label: "Pending / Overdue",
        value: marinePolicies.filter(
          (item) =>
            item.statusLabel === "Pending Submission" ||
            item.statusLabel === "Overdue",
        ).length,
      },
    ];
  }, [marinePolicies]);

  const handleDownloadDeclarationFile = async (fileUrl) => {
    if (!fileUrl) return;
    try {
      const res = await downloadFile(fileUrl);
      if (res?.imageUrl) {
        popupOpenWithCheckingPermission(res.imageUrl);
      }
    } catch (error) {
      // Keep silent to match other dashboard document downloads.
    }
  };

  const handleFileNow = (row) => {
    const nextPendingRow = getNextPendingDeclarationRow(selectedTablePolicy);
    const nextPendingId = nextPendingRow?.source?.id || nextPendingRow?.id || null;
    const rowId = row?.id || null;
    if (nextPendingId && rowId && nextPendingId !== rowId) return;
    setSelectedUploadRow(row || null);
    setSelectedUploadPolicy(selectedTablePolicy || null);
    setSelectedTablePolicy(null);
  };

  const handleDownloadMarineDeclarationTemplate = async () => {
    const policyIdentifier = selectedUploadPolicy?.id;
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
      popupOpenWithCheckingPermission(presignedUrl);
    } catch (error) {
      console.error("Failed to download declaration template", error);
    } finally {
      setIsMarineTemplateLoading(false);
    }
  };

  const handleMarineUploadSuccess = async () => {
    const client =
      typeof window !== "undefined"
        ? JSON.parse(sessionStorage.getItem("currentClient") || "null")
        : null;
    if (client?.id) {
      await fetchUserPolicy(client.id, "0", { force: true });
    }
  };

  const renderLoading = () => (
    <div className={containerStyles.claimsGrid}>
      {Array.from({ length: 2 }).map((_, index) => (
        <div
          key={`marine-declaration-skeleton-${index}`}
          className={containerStyles.skeletonCard}
        />
      ))}
    </div>
  );

  const handleResetFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
  };

  return (
    <>
      <Head>
        <title>Marine Declaration | BimaKavach</title>
        <meta name="description" content="" />
        <meta name="robots" content="noindex" />
      </Head>
      <main className={dashboardStyle.dashboardPage}>
        <DashboardHeader />
        <NavigationBar />
        <PoliciesOverview
          icon={<PolicyDocumentsIcon />}
          title="Marine Declaration"
          description="Track and manage marine declarations across your policies"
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

        <section className={styles.section}>
          <div className={styles.container}>
            <div className={styles.content}>
              {isUserPolicyLoading ? (
                renderLoading()
              ) : (
                <>
                  <div className={containerStyles.containerHeader}>
                    <div className={containerStyles.headerControls}>
                      <div className={containerStyles.searchBox}>
                        <input
                          className="font12-m"
                          type="search"
                          placeholder="Search by policy, product or company"
                          value={searchTerm}
                          onChange={(event) => setSearchTerm(event.target.value)}
                        />
                        <i>
                          <SearchIcon />
                        </i>
                      </div>
                    </div>

                    <div className={containerStyles.hdrActnMblBtn}>
                      <button
                        className="font14-b text-secondary"
                        type="button"
                        onClick={() => setIsMobileSortOpen((prev) => !prev)}
                      >
                        Sort & Filter
                        <i>
                          <ActionDots />
                        </i>
                      </button>
                    </div>

                    <div
                      className={`${containerStyles.headerActions} ${
                        isMobileSortOpen ? containerStyles.headerActionsOpen : ""
                      }`}
                    >
                      <div className={containerStyles.headerActionHdr}>
                        <button
                          type="button"
                          onClick={() => setIsMobileSortOpen((prev) => !prev)}
                        >
                          <ActionArrowDown />
                        </button>
                        <h4 className="font24-b text-secondary">
                          Sort and Filter
                        </h4>
                      </div>
                      <div className={containerStyles.headerActionBody}>
                        <div className={styles.filterControl}>
                          <SelectDropdown
                            name="marineDeclarationStatus"
                            label="Status"
                            placeholder="&nbsp;"
                            options={statusOptions}
                            value={statusFilter}
                            onChange={setStatusFilter}
                            isFilter={true}
                          />
                        </div>
                      </div>
                      <div className={containerStyles.headerActionFtr}>
                        <ButtonItem
                          title="Reset All"
                          variante="ghost"
                          size="medium"
                          onClick={handleResetFilters}
                        />
                        <ButtonItem
                          title="Apply Changes"
                          variante="orange"
                          size="medium"
                          onClick={() => setIsMobileSortOpen(false)}
                        />
                      </div>
                    </div>

                    {isMobileSortOpen && (
                      <div className={containerStyles.headerActionOverlay}></div>
                    )}
                  </div>

                  {filteredRows.length > 0 ? (
                    <DashboardTable
                      className={styles.table}
                      columns={[
                        {
                          key: "policyNumber",
                          header: "Policy Number",
                          render: (row) => row.policyNumber,
                        },
                        {
                          key: "productName",
                          header: "Product Name",
                          render: (row) => row.productName,
                        },
                        {
                          key: "companyName",
                          header: "Company",
                          render: (row) => row.companyName,
                        },
                        {
                          key: "status",
                          header: "Status",
                          render: (row) => (
                            <StatusBadge
                              label={row.statusLabel}
                              tone={row.statusTone}
                            />
                          ),
                        },
                        {
                          key: "actions",
                          header: "Actions",
                          render: (row) => (
                            <ButtonItem
                              title="Open Marine Declaration"
                              size="extraSmall"
                              variante="orange"
                              rightIcon={<ArrowRight />}
                              className={styles.actionButton}
                              onClick={() => setSelectedTablePolicy(row.policy)}
                            />
                          ),
                        },
                      ]}
                      rows={filteredRows}
                      rowKey={(row) => row.id}
                      emptyMessage="No marine declarations found for the selected business."
                    />
                  ) : (
                    <div className={containerStyles.emptyState}>
                      <i>
                        <EmptyIcon />
                      </i>
                      <p className="font16-m text-secondaryLight">
                        It looks like the filters do not match any marine declarations.
                        You can reset and try again.
                      </p>
                      <ButtonItem
                        title="Reset all Filters"
                        variante="secondary"
                        size="medium"
                        onClick={handleResetFilters}
                      />
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </section>

        <MarineDeclarationTableModal
          show={Boolean(selectedTablePolicy)}
          onClose={() => {
            setSelectedTablePolicy(null);
          }}
          items={selectedTablePolicy?.declarationUploads || []}
          onDownload={(fileUrl) => handleDownloadDeclarationFile(fileUrl)}
          onFileNow={handleFileNow}
          policyStartDate={selectedTablePolicy?.policyStartDate}
          declarationType={selectedTablePolicy?.declarationType}
        />

        <MarineDeclarationModal
          show={Boolean(selectedUploadPolicy && selectedUploadRow)}
          onClose={() => {
            setSelectedUploadRow(null);
            setSelectedUploadPolicy(null);
          }}
          onDownload={handleDownloadMarineDeclarationTemplate}
          isDownloadDisabled={isMarineTemplateLoading}
          policyId={selectedUploadPolicy?.id || null}
          companyDetails={selectedUploadPolicy?.companyDetails}
          insurerDetails={selectedUploadPolicy?.insurer_data}
          productData={
            selectedUploadPolicy?.product_data?.product ||
            selectedUploadPolicy?.product_data
          }
          declarationPeriod={selectedUploadRow}
          declarationValue={selectedUploadRow?.declarationValue ?? 0}
          onSubmitSuccess={handleMarineUploadSuccess}
        />
      </main>
    </>
  );
}

const SearchIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M7.84923 1.5C8.10322 1.53959 8.36266 1.5607 8.61119 1.61876C10.1651 1.98032 11.3285 2.84067 12.0195 4.23413C12.8552 5.92053 12.6831 7.55678 11.6344 9.11386C11.5962 9.17192 11.547 9.22734 11.5033 9.28277C11.4596 9.33819 11.4159 9.39361 11.364 9.45959C11.3941 9.49126 11.4214 9.52029 11.4514 9.55196C12.3909 10.4941 13.3304 11.4389 14.2671 12.3811C14.5211 12.6371 14.5675 12.9327 14.4009 13.2019C14.1988 13.5265 13.7318 13.6004 13.4314 13.3549C13.385 13.318 13.3413 13.2758 13.3003 13.2335C12.3609 12.2914 11.4214 11.3466 10.4847 10.4044C10.4574 10.3754 10.4382 10.3411 10.4273 10.3279C10.1051 10.4915 9.82103 10.663 9.51515 10.7871C8.14418 11.3466 6.77048 11.3466 5.41863 10.7343C4.00669 10.093 3.08361 9.02941 2.67942 7.57262C2.32166 6.28209 2.49917 5.04434 3.20651 3.89368C3.95754 2.67705 5.06087 1.91962 6.48919 1.60556C6.72132 1.55542 6.95892 1.53431 7.19379 1.5C7.41227 1.5 7.63075 1.5 7.84923 1.5ZM7.51605 9.92671C9.54519 9.94255 11.2084 8.33796 11.2248 6.35598C11.2412 4.39512 9.57797 2.77997 7.53517 2.76678C5.50056 2.75358 3.83737 4.35025 3.81825 6.33223C3.79914 8.29837 5.45959 9.91088 7.51605 9.92671Z"
      fill="currentColor"
    />
  </svg>
);
