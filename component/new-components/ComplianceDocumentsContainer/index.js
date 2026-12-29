import React, { useMemo, useState } from "react";
import DashboardTable from "@/component/new-components/DashboardTable";
import ButtonItem from "@/component/v3/Button";
import SelectDropdown from "@/component/v4/FormElements/SelectDropdown";
import DownloadIcon from "@/component/v3/Icons/DownloadIcon";
import EmptyIcon from "@/pages/dashboard/components/Icons/EmptyIcon";
import ActionDots from "@/pages/dashboard/components/Icons/ActionDots";
import ActionArrowDown from "@/pages/dashboard/components/Icons/ActionArrowDown";

import containerStyles from "@/component/new-components/ClaimsContainer/ClaimsContainer.module.css";
import styles from "./ComplianceDocumentsContainer.module.css";

export default function ComplianceDocumentsContainer({
  documents = [],
  isLoading = false,
  internalScroll = false,
  onDownload = () => {},
  downloadingId = "",
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [documentTypeFilter, setDocumentTypeFilter] = useState("all");
  const [isMobileSortOpen, setIsMobileSortOpen] = useState(false);

  const documentTypeOptions = useMemo(() => {
    const types = Array.from(
      new Set(documents.map((item) => item?.documentName).filter(Boolean)),
    );
    return [
      { name: "All", value: "all" },
      ...types.map((item) => ({ name: item, value: item })),
    ];
  }, [documents]);

  const filteredRows = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return documents.filter((item) => {
      const matchesType =
        documentTypeFilter === "all"
          ? true
          : String(item?.documentName) === String(documentTypeFilter);

      if (!matchesType) return false;
      if (!query) return true;

      const companyName = String(item?.companyName || "").toLowerCase();
      const documentName = String(item?.documentName || "").toLowerCase();

      return (
        companyName.includes(query) ||
        documentName.includes(query)
      );
    });
  }, [documents, documentTypeFilter, searchTerm]);

  const handleResetFilters = () => {
    setSearchTerm("");
    setDocumentTypeFilter("all");
  };

  const renderLoading = () => (
    <div className={containerStyles.claimsGrid}>
      {Array.from({ length: 2 }).map((_, index) => (
        <div
          key={`compliance-skeleton-${index}`}
          className={containerStyles.skeletonCard}
        />
      ))}
    </div>
  );

  const renderTable = () => (
    <DashboardTable
      columns={[
        {
          key: "companyName",
          header: "Company",
          render: (row) => row?.companyName || "-",
        },
        {
          key: "documentName",
          header: "Document",
          render: (row) => row?.documentName || "-",
        },
        {
          key: "download",
          header: "Actions",
          align: "center",
          render: (row) => (
            <button
              type="button"
              className={styles.downloadButton}
              onClick={() => onDownload(row)}
              disabled={!row?.documentUrl || downloadingId === row?.id}
              aria-label={`Download ${row?.documentName || "document"}`}
              title="Download"
            >
              <DownloadIcon />
              <span className="font14-m">Download</span>
            </button>
          ),
        },
      ]}
      rows={filteredRows}
      rowKey={(row, index) => row?.id ?? `compliance-${index}`}
      emptyMessage="No compliance documents found."
    />
  );

  return (
    <div className={containerStyles.claimsBlock}>
      <div className={containerStyles.container}>
        <div
          className={`${containerStyles.claimsContent} ${
            internalScroll ? containerStyles.claimsContentScroll : ""
          }`}
        >
          <div className={containerStyles.containerHeader}>
            <div className={containerStyles.headerControls}>
              <div className={containerStyles.searchBox}>
                <input
                  className="font12-m"
                  type="search"
                  placeholder="Search by company or document name"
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
                <h4 className="font24-b text-secondary">Sort and Filter</h4>
              </div>
              <div className={containerStyles.headerActionBody}>
                <div>
                  <SelectDropdown
                    name="documentType"
                    label="Document Type"
                    placeholder="&nbsp;"
                    options={documentTypeOptions}
                    value={documentTypeFilter}
                    onChange={setDocumentTypeFilter}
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

          <div className={internalScroll ? containerStyles.scrollArea : undefined}>
            {isLoading ? (
              renderLoading()
            ) : filteredRows.length > 0 ? (
              renderTable()
            ) : (
              <div className={containerStyles.emptyState}>
                <i>
                  <EmptyIcon />
                </i>
                <p className="font16-m text-secondaryLight">
                  It looks like the filters do not match any compliance documents.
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
          </div>
        </div>
      </div>
    </div>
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
