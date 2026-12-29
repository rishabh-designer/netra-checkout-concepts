import React, { useMemo, useState } from "react";
import dayjs from "dayjs";
import containerStyles from "./RequestsContainer.module.css";
import ClaimsCard from "../ClaimsCard";
import DashboardListView from "../DashboardListView";
import DashboardTable, { StatusBadge } from "../DashboardTable";
import tableStyles from "../DashboardTable/DashboardTable.module.css";
import ButtonItem from "@/component/v3/Button";
import ArrowRight from "@/component/v3/Icons/ArrowRight";
import SelectDropdown from "@/component/v4/FormElements/SelectDropdown";
import EmptyIcon from "@/pages/dashboard/components/Icons/EmptyIcon";
import ActionArrowDown from "@/pages/dashboard/components/Icons/ActionArrowDown";
import ActionDots from "@/pages/dashboard/components/Icons/ActionDots";
import ShieldIcon from "@/component/v4/ShieldIcon";

const RequestsContainer = ({
  requests = [],
  isLoading = false,
  companyIdFilter = "0",
  internalScroll = false,
  onRequestAction = () => { },
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [filterYear, setFilterYear] = useState("all");
  const [isMobileSortOpen, setIsMobileSortOpen] = useState(false);
  const closeMobileSort = () => setIsMobileSortOpen(false);
  const hasActiveFilters = statusFilter !== "all" || filterYear !== "all";

  const getCompanyId = (item) =>
    item?.policy?.companyDetails?.company_id ??
    item?.policy?.companyDetails?.companyId ??
    item?.policy?.companyDetails?.id ??
    item?.policy?.company_id ??
    item?.policy?.companyId ??
    item?.company_id ??
    item?.companyId;

  const companyFilteredRequests = useMemo(() => {
    if (!companyIdFilter || companyIdFilter === "0") return requests;
    return requests.filter(
      (item) => String(getCompanyId(item) ?? "") === String(companyIdFilter),
    );
  }, [requests, companyIdFilter]);

  const items = useMemo(
    () => companyFilteredRequests.filter((item) => item?.raisedByClient),
    [companyFilteredRequests],
  );

  const getRequestStatus = (item) => {
    const status = String(item?.status || "").trim().toLowerCase();
    if (status.includes("draft")) return "Draft";
    if (status.includes("approved")) return "Approved";
    if (status.includes("completed") || status.includes("settled"))
      return "Settled";
    if (status.includes("rejected")) return "Rejected";
    if (status.includes("info required")) return "Info Required";
    if (status.includes("payment processing")) return "Payment Processing";
    return "In Progress";
  };

  const getStatusTone = (status) => {
    if (status === "Settled") return "statusSettled";
    if (status === "Approved") return "statusSettled";
    if (status === "Draft") return "statusDraft";
    if (status === "Rejected") return "statusFiled";
    if (status === "Info Required") return "statusFiled";
    if (status === "Payment Processing") return "statusInProgress";
    if (status === "In Progress") return "statusInProgress";
    return "statusFiled";
  };

  const getRequestFileUrl = (item) =>
    item?.file_url || item?.fileUrl || item?.document_url || "";

  const getCompanyName = (item) =>
    item?.policy?.companyName ||
    item?.policy?.companyDetails?.companyName ||
    item?.policy?.companyDetails?.name ||
    item?.companyName ||
    "-";

  const getRequestTypeLabel = (item) =>
    item?.requestType?.name ||
    item?.requestType?.label ||
    item?.request_type?.name ||
    item?.request_type?.label ||
    item?.request_type_name ||
    (typeof item?.requestType === "string" ? item.requestType : "") ||
    "-";

  const getInsurancePartner = (item) =>
    item?.policy?.insurer_data?.fullName ||
    item?.policy?.insurer_data?.name ||
    item?.insurer_data?.fullName ||
    item?.insurer_data?.name ||
    "-";

  const getFiledDate = (item) =>
    item?.createdAt
      ? dayjs(item.createdAt).format("DD/MM/YYYY")
      : item?.updatedAt
        ? dayjs(item.updatedAt).format("DD/MM/YYYY")
        : "-";

  const getTrackingId = (item) =>
    item?.requestNumber ||
    item?.request_number ||
    item?.request_form_uuid ||
    item?.requestId ||
    item?.formUuid ||
    item?.form_uuid ||
    item?.id ||
    "-";

  const getActionState = (item) => {
    const status = getRequestStatus(item);
    const fileUrl = String(getRequestFileUrl(item) || "").trim();

    if (status === "Settled" || status === "Approved") {
      return fileUrl
        ? { label: "Download", disabled: false }
        : { label: "Document Pending", disabled: true };
    }

    if (status === "Rejected") {
      return { label: "No Action Available", disabled: true, hide: true };
    }

    if (status === "Draft") {
      return { label: "Continue", disabled: false };
    }

    if (status === "Info Required") {
      return { label: "Take Action", disabled: false };
    }

    return { label: "Take Action", disabled: true };
  };

  const getRequestYear = (item) => {
    const sourceDate = item?.createdAt || item?.updatedAt;
    const parsed = sourceDate ? dayjs(sourceDate) : null;
    return parsed && parsed.isValid() ? parsed.year() : null;
  };

  const availableYears = useMemo(() => {
    const years = items
      .map((item) => getRequestYear(item))
      .filter((year) => year !== null);
    return Array.from(new Set(years)).sort((a, b) => b - a);
  }, [items]);

  const statusOptions = [
    { name: "All", value: "all" },
    { name: "Draft", value: "Draft" },
    { name: "In Progress", value: "In Progress" },
    { name: "Info Required", value: "Info Required" },
    { name: "Approved", value: "Approved" },
    { name: "Rejected", value: "Rejected" },
    { name: "Payment Processing", value: "Payment Processing" },
    { name: "Settled", value: "Settled" },
  ];

  const yearOptions = useMemo(
    () => [
      { name: "All", value: "all" },
      ...availableYears.map((year) => ({
        name: String(year),
        value: String(year),
      })),
    ],
    [availableYears],
  );

  const filteredItems = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return items.filter((item) => {
      const status = getRequestStatus(item);
      const year = getRequestYear(item);
      const matchesStatus =
        statusFilter === "all" ? true : status === statusFilter;
      const matchesYear =
        filterYear === "all" ? true : year === Number(filterYear);

      if (!matchesStatus || !matchesYear) {
        return false;
      }

      if (!query) {
        return true;
      }

      const name = item?.policy?.product_data?.name || "";
      const requestType = getRequestTypeLabel(item);
      const policyNumber =
        item?.policy?.insurerPolicyNumber ||
        item?.policy?.internalPolicyNumber ||
        "";
      const company = item?.policy?.companyDetails?.companyName || "";
      return (
        name.toLowerCase().includes(query) ||
        requestType.toLowerCase().includes(query) ||
        policyNumber.toLowerCase().includes(query) ||
        company.toLowerCase().includes(query)
      );
    });
  }, [filterYear, items, searchTerm, statusFilter]);

  const handleResetFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
    setFilterYear("all");
  };

  const renderLoading = () => (
    <div className={containerStyles.requestsGrid}>
      {Array.from({ length: 2 }).map((_, index) => (
        <div
          key={`request-skeleton-${index}`}
          className={containerStyles.skeletonCard}
        />
      ))}
    </div>
  );

  const renderGrid = () => (
    <div className={containerStyles.requestsGrid}>
      {filteredItems.map((item) => {
        const actionState = getActionState(item);
        return (
        <ClaimsCard
          key={item.id}
          icon={
            item?.product_data?.image ||
            item?.insurer_data?.image
          }
          title={item?.product_data?.name || "Request"}
          extraInfo={
            item?.policy?.insurerPolicyNumber ||
            item?.policy?.internalPolicyNumber ||
            "-"
          }
          status={getRequestStatus(item)}
          details={[
            {
              id: "company-name",
              label: "Company Name",
              value: getCompanyName(item),
            },
            {
              id: "insurance-partner",
              label: "Insurance Partner",
              value: getInsurancePartner(item),
            },
            {
              id: "request-type",
              label: "Request Type",
              value: getRequestTypeLabel(item),
            },
            {
              id: "filed-date",
              label: "Filed Date",
              value: getFiledDate(item),
            },
            {
              id: "tracking-id",
              label: "Tracking ID",
              value: getTrackingId(item),
            },
          ]}
          onAction={() => onRequestAction(item)}
          actionLabel={actionState.label}
          actionDisabled={actionState.disabled}
          actionHide={actionState.hide || false}
        />
        );
      })}
    </div>
  );

  const renderTable = () => (
    <DashboardTable
      columns={[
        {
          key: "policyName",
          header: "Policy Name",
          render: (item) => item?.product_data?.name || "Request",
        },
        {
          key: "policyNumber",
          header: "Policy Number",
          render: (item) =>
            item?.policy?.insurerPolicyNumber ||
            item?.policy?.internalPolicyNumber ||
            "-",
        },
        {
          key: "requestType",
          header: "Request Type",
          render: (item) => getRequestTypeLabel(item),
        },
        {
          key: "companyName",
          header: "Company Name",
          render: (item) => getCompanyName(item),
        },
        {
          key: "requestedOn",
          header: "Requested On",
          render: (item) =>
            item?.submitted_date ? dayjs(item.submitted_date).format("DD/MM/YYYY") : "-",
        },
        {
          key: "insurer",
          header: "Insurer",
          render: (item) => item?.insurer_data?.fullName || "-",
        },
        {
          key: "trackingId",
          header: "Tracking ID",
          render: (item) => getTrackingId(item),
        },
        {
          key: "status",
          header: "Status",
          render: (item) => {
            const status = getRequestStatus(item);
            return <StatusBadge label={status} tone={getStatusTone(status)} />;
          },
        },
        {
          key: "action",
          header: "Action",
          render: (item) => {
            const actionState = getActionState(item);
            return actionState.hide ? null : (
              <ButtonItem
                title={actionState.label}
                variante="violet"
                size="extraSmall"
                rightIcon={<ArrowRight />}
                onClick={() => onRequestAction(item)}
                disabled={actionState.disabled}
                className={tableStyles.actionButton}
              />
            );
          },
        },
      ]}
      rows={filteredItems}
      rowKey={(row, index) => row?.id ?? `request-${index}`}
    />
  );

  return (
    <div className={containerStyles.requestsBlock}>
      <div className={containerStyles.container}>
        <div
          className={`${containerStyles.requestsContent} ${internalScroll ? containerStyles.requestsContentScroll : ""
            }`}
        >
          <div className={containerStyles.containerHeader}>
            <div className={containerStyles.headerControls}>
              <div className={containerStyles.searchBox}>
                <input
                  className="font12-m"
                  type="search"
                  placeholder="Search by request, policy, or company"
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
                className={`font14-b text-secondary ${hasActiveFilters ? containerStyles.filterButtonActive : ""}`}
                type="button"
                onClick={() => setIsMobileSortOpen((prev) => !prev)}
              >
                Sort & Filter
                {hasActiveFilters ? (
                  <span className={containerStyles.filterActiveDot} aria-hidden="true" />
                ) : null}
                <i><ActionDots /></i>
              </button>
            </div>
            <div className={`${containerStyles.headerActions} ${isMobileSortOpen ? containerStyles.headerActionsOpen : ""}`}>
              <div className={containerStyles.headerActionHdr}>
                <button type="button" onClick={closeMobileSort}>
                  <ActionArrowDown />
                </button>
                <h4 className="font24-b text-secondary">Sort and Filter</h4>
              </div>
              <div className={containerStyles.headerActionBody}>
                <div className={containerStyles.filterSelect}>
                  <SelectDropdown
                    name="status"
                    label="Status"
                    placeholder="&nbsp;"
                    options={statusOptions}
                    value={statusFilter}
                    onChange={(value) => setStatusFilter(value)}
                    isFilter={true}
                  />
                </div>

                <div className={containerStyles.filterSelect}>
                  <SelectDropdown
                    name="year"
                    label="Filter by Year"
                    placeholder="&nbsp;"
                    options={yearOptions}
                    value={filterYear}
                    onChange={setFilterYear}
                    isFilter={true}
                  />
                </div>
              </div>
              <div className={containerStyles.headerActionFtr}>
                <ButtonItem
                  title="Close"
                  variante="orange"
                  size="medium"
                  onClick={closeMobileSort}
                />
              </div>
            </div>
            {isMobileSortOpen ? (
              <div
                className={containerStyles.headerActionOverlay}
                onClick={closeMobileSort}
              />
            ) : null}
          </div>

          <div
            className={internalScroll ? containerStyles.scrollArea : undefined}
          >
            <DashboardListView
              items={filteredItems}
              isLoading={isLoading}
              threshold={6}
              renderLoading={renderLoading}
              renderGrid={renderGrid}
              renderTable={renderTable}
              renderEmpty={() => hasActiveFilters ? (
                <div className={containerStyles.emptyState}>
                  <i>
                    <EmptyIcon />
                  </i>
                  <p className="font16-m text-secondaryLight">
                    No requests found. Please adjust your filters and try again.
                  </p>
                  <ButtonItem
                    title="Remove All Filters"
                    variante="secondary"
                    size="medium"
                    onClick={handleResetFilters}
                  />
                </div>
              ) : (
                <div className={containerStyles.emptyState}>
                  <ShieldIcon />
                  <p className="font16-m text-secondaryLight">
                    You have not raised any requests yet. Once you raise a request, it will appear here for you to track and manage.
                  </p>
                </div>
              )}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default RequestsContainer;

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
