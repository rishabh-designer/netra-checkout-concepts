import React, { useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import Image from "next/image";
import StateContext from "@/StateContext";
import dayjs from "dayjs";
import DashboardListView from "../DashboardListView";
import DashboardTable, { StatusBadge } from "../DashboardTable";
import tableStyles from "../DashboardTable/DashboardTable.module.css";
import ButtonItem from "@/component/v3/Button";
import ArrowRight from "@/component/v3/Icons/ArrowRight";
import DownloadIcon from "@/component/v3/Icons/DownloadIcon";
import PolicyStatusInfoTooltip from "@/component/new-components/PolicyStatusInfoTooltip";
import { downloadFile } from "@/services/dashboardService";
import {
  PERMISSION,
  getEffectivePolicyEndDate,
  hasDocumentPermissionForItem,
  isSingleTransitPolicy,
  popupOpenWithCheckingPermission,
} from "@/utils";

import DashboardContext from "@/ContextAPI/DashboardContext";
import SelectDropdown from "@/component/v4/FormElements/SelectDropdown";

import containerStyles from "./PoliciesContainer.module.css";
import cardStyles from "../PoliciesCard/PoliciesCard.module.css";
import EmptyIcon from "@/pages/dashboard/components/Icons/EmptyIcon";
import ActionDots from "@/pages/dashboard/components/Icons/ActionDots";
import ActionArrowDown from "@/pages/dashboard/components/Icons/ActionArrowDown";
import ShieldIcon from "@/component/v4/ShieldIcon";

// SDT_icon.svg

const POLICY_ISSUANCE_TOOLTIP =
  "Your policy is being issued. We will share the policy copy once it’s ready.";

export default function PoliciesContainer({
  policyFilter,
  actionLabel = "View",
  onAction,
  items,
  isLoading: isLoadingOverride,
  getPolicyStatusOverride,
  metrics: metricsProp,
  showPolicyCopyDownload = true,
  internalScroll = false,
  hideSumInsured = false,
}) {
  const router = useRouter();
  const { currentClient, currentCompanyPermission, businessSelectValue } =
    useContext(StateContext);
  const { userPolicyList, fetchUserPolicy, isUserPolicyLoading } =
    useContext(DashboardContext);
  const now = dayjs();
  const [searchTerm, setSearchTerm] = useState("");
  const [isMobileSortOpen, setIsMobileSortOpen] = useState(false);
  const [showActiveOnly, setShowActiveOnly] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [filterYear, setFilterYear] = useState("all");
  const closeMobileSort = () => setIsMobileSortOpen(false);
  const hasActiveFilters =
    statusFilter !== "all" ||
    filterYear !== "all" ||
    showActiveOnly !== true;

  const statusOptions = [
    { name: "All", value: "all" },
    { name: "Active", value: "Active" },
    { name: "Expired", value: "Expired", disabled: showActiveOnly },
    { name: "Cancelled", value: "Cancelled" },
    { name: "Expiring Soon", value: "Expiring Soon" },
  ];

  useEffect(() => {
    if (items) return;
    if (currentClient?.id && userPolicyList.length === 0) {
      fetchUserPolicy(currentClient.id, "0");
    }
  }, [
    currentClient?.id,
    userPolicyList,
    fetchUserPolicy,
    items,
  ]);

  const handlePolicyClick = (policy) => {
    if (!policy?.id) return;
    router.push(`/dashboard/policy-details?policyId=${policy.id}`);
  };

  const getPolicyStatus = (policy) => {
    const isCancelled = Boolean(policy?.cancelled_at || policy?.cancelledAt);
    if (isCancelled) {
      return { label: "Cancelled", className: cardStyles.statusInactive };
    }

    const startDate = policy?.policyStartDate
      ? dayjs(policy.policyStartDate)
      : null;
    const endDate = getEffectivePolicyEndDate(policy);

    if (endDate && endDate.isValid() && endDate.isBefore(now, "day")) {
      return { label: "Expired", className: cardStyles.statusInactive };
    }

    const hasValidStart = startDate && startDate.isValid();
    const hasValidEnd = endDate && endDate.isValid();
    const withinDateRange =
      hasValidStart &&
      hasValidEnd &&
      (now.isAfter(startDate, "day") || now.isSame(startDate, "day")) &&
      (now.isBefore(endDate, "day") || now.isSame(endDate, "day"));

    if (hasValidEnd && !isSingleTransitPolicy(policy)) {
      const termDays =
        hasValidStart && hasValidEnd ? endDate.diff(startDate, "day") : null;
      const cutoffDays = termDays !== null && termDays >= 365 ? 60 : 30;
      const expireSoonStart = endDate.subtract(cutoffDays, "day");
      const inExpireWindow =
        (now.isAfter(expireSoonStart, "day") ||
          now.isSame(expireSoonStart, "day")) &&
        (now.isBefore(endDate, "day") || now.isSame(endDate, "day"));

      if (inExpireWindow && (!hasValidStart || withinDateRange)) {
        return { label: "Expiring Soon", className: cardStyles.statusExpiring };
      }
    }

    if (!policy?.policyCopy) {
      return {
        label: "Active",
        className: cardStyles.statusActive,
        showInfoIcon: true,
      };
    }

    if (withinDateRange) {
      return { label: "Active", className: cardStyles.statusActive };
    }

    return {
      label: "Active",
      className: cardStyles.statusActive,
      showInfoIcon: true,
    };
  };

  const getPolicyStatusTone = (label) => {
    if (label === "Active") return "statusActive";
    if (label === "Expired") return "statusInactive";
    if (label === "Cancelled") return "statusInactive";
    if (label === "Expiring Soon") return "statusExpiring";
    if (label === "In Progress") return "statusInProgress";
    if (label === "Pending") return "statusPending";
    if (label === "Pending Info") return "statusPending";
    if (label === "Not Started") return "statusPending";
    return "statusPending";
  };

  const getStatusClassName = (label) => {
    if (label === "Active") return cardStyles.statusActive;
    if (label === "Expired") return cardStyles.statusInactive;
    if (label === "Cancelled") return cardStyles.statusInactive;
    if (label === "Expiring Soon") return cardStyles.statusExpiring;
    if (label === "Pending Info") return cardStyles.statusPending;
    return cardStyles.statusPending;
  };

  const resolveStatus = (policy) => {
    if (typeof getPolicyStatusOverride === "function") {
      const override = getPolicyStatusOverride(policy);
      if (typeof override === "string") {
        return { label: override, className: getStatusClassName(override) };
      }
      if (override?.label) {
        return {
          label: override.label,
          className: override.className || getStatusClassName(override.label),
          showInfoIcon: Boolean(override?.showInfoIcon),
        };
      }
    }
    return getPolicyStatus(policy);
  };

  const getPolicyYear = (policy) => {
    const sourceDate = policy?.policyStartDate || policy?.policyEndDate;
    const parsed = sourceDate ? dayjs(sourceDate) : null;
    return parsed && parsed.isValid() ? parsed.year() : null;
  };

  const getPolicyNumberDisplay = (policy) => {
    if (!policy?.policyCopy) {
      return policy?.internalPolicyNumber || "-";
    }
    return policy?.insurerPolicyNumber || policy?.internalPolicyNumber || "-";
  };

  const renderInsurerCell = (policy) => {
    const insurerName = policy?.insurer_data?.name || "-";
    const insurerLogo = policy?.insurer_data?.image;
    return (
      <div className={containerStyles.insurerCell}>
        {/* {insurerLogo && (
          <span className={containerStyles.insurerLogo}>
            <Image src={insurerLogo} alt={insurerName} width={40} height={20} />
          </span>
        )} */}
        <span>{insurerName}</span>
      </div>
    );
  };

  const formatCurrency = (value) =>
    value || value === 0 ? `₹ ${value}` : "As per Policy Schedule";

  const shouldUseDirectSdtIcon =
    router.pathname === "/dashboard/documents/policy/other-brokers";

  const getPolicyLogoSrc = (policy) =>
     policy?.insurer_data?.image ||
        policy?.product_data?.image ||
      null
  const basePolicyList = useMemo(() => {
    const selectedCompanyId = businessSelectValue?.value;
    const source = items || userPolicyList;
    const companyFiltered =
      selectedCompanyId && selectedCompanyId !== "0"
        ? source.filter((policy) => {
          const companyId =
            policy?.companyDetails?.company_id ??
            policy?.companyDetails?.companyId ??
            policy?.companyDetails?.id ??
            policy?.company_id ??
            policy?.companyId;
          return String(companyId ?? "") === String(selectedCompanyId);
        })
        : source;
    if (typeof policyFilter === "function") {
      return companyFiltered.filter(policyFilter);
    }
    return companyFiltered;
  }, [businessSelectValue?.value, items, policyFilter, userPolicyList]);

  const metricsFromPolicies = (() => {
    let activeCount = 0;
    let expiringCount = 0;

    basePolicyList.forEach((policy) => {
      const statusLabel = resolveStatus(policy).label;
      if (statusLabel === "Active") activeCount += 1;
      if (statusLabel === "Expiring Soon") expiringCount += 1;
    });

    return {
      total: basePolicyList.length,
      active: activeCount,
      expiring: expiringCount,
    };
  })();

  const metrics = metricsProp || [
    { label: "Total Policy", value: metricsFromPolicies.total },
    { label: "Active Policy", value: metricsFromPolicies.active },
    { label: "Expiring Soon", value: metricsFromPolicies.expiring },
  ];

  const availableYears = useMemo(() => {
    const years = basePolicyList
      .map((policy) => getPolicyYear(policy))
      .filter((year) => year !== null);
    return Array.from(new Set(years)).sort((a, b) => b - a);
  }, [basePolicyList]);

  const yearOptions = useMemo(() => {
    const uniqueYears = availableYears.map((year) => ({
      name: String(year),
      value: String(year),
    }));

    return [{ name: "All", value: "all" }, ...uniqueYears];
  }, [availableYears]);

  const filteredPolicies = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return basePolicyList.filter((policy) => {
      const status = resolveStatus(policy).label;
      const isCancelled = Boolean(policy?.cancelled_at || policy?.cancelledAt);
      const endDate = getEffectivePolicyEndDate(policy);
      const isNotExpired =
        endDate && endDate.isValid() && !endDate.isBefore(now, "day");
      const matchesActive =
        statusFilter === "Cancelled"
          ? true
          : showActiveOnly
            ? isNotExpired && !isCancelled
            : true;
      const year = getPolicyYear(policy);
      const matchesYear =
        filterYear === "all" ? true : year === Number(filterYear);
      const matchesStatus =
        statusFilter === "all" ? true : status === statusFilter;

      if (!matchesActive || !matchesYear || !matchesStatus) {
        return false;
      }

      if (!query) {
        return true;
      }

      const name = policy?.product_data?.name || "";
      const policyNumber = policy?.internalPolicyNumber || "";
      const insurerPolicyNumber = policy?.insurerPolicyNumber || "";
      const company = policy?.companyName || "";
      const insurerName = policy?.insurer_data?.name || "";
      const insurerFullName = policy?.insurer_data?.fullName || "";
      return (
        name.toLowerCase().includes(query) ||
        policyNumber.toLowerCase().includes(query) ||
        insurerPolicyNumber.toLowerCase().includes(query) ||
        company.toLowerCase().includes(query) ||
        insurerName.toLowerCase().includes(query) ||
        insurerFullName.toLowerCase().includes(query)
      );
    });
  }, [basePolicyList, filterYear, searchTerm, showActiveOnly, statusFilter]);

  const handleResetFilters = () => {
    setSearchTerm("");
    setShowActiveOnly(true);
    setStatusFilter("all");
    setFilterYear("all");
  };

  const handleActionClick = (policy) => {
    if (onAction) {
      onAction(policy);
      return;
    }
    handlePolicyClick(policy);
  };

  const handleDownloadPolicyCopy = async (policy, event) => {
    event?.stopPropagation();
    const canDownloadPolicyCopy = hasDocumentPermissionForItem({
      currentClient,
      currentCompanyPermission,
      item: policy,
      permissionKey: PERMISSION.READ_POLICY_FILE,
    });
    if (!policy?.policyCopy || !canDownloadPolicyCopy) return;

    try {
      const res = await downloadFile(policy.policyCopy);
      if (res?.imageUrl) {
        popupOpenWithCheckingPermission(res.imageUrl);
      }
    } catch {
      // Silent fail for now.
    }
  };

  return (
    <div className={containerStyles.policyCardBlock}>
      <div className={containerStyles.container}>
        <div className={`${containerStyles.policyCardContent} ${internalScroll ? containerStyles.policyCardContentScroll : ""}`}>
          <div className={containerStyles.containerHeader}>
            <div className={containerStyles.headerControls}>
              <div className={containerStyles.searchBox}>
                <input
                  type="search"
                  placeholder="Search Policies"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  className="font12-m"
                />
                <i><SearchIcon /></i>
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
                <div className={containerStyles.filterSwitch}>
                  <label>
                    <input
                      type="checkbox"
                      checked={showActiveOnly}
                      onChange={(event) => setShowActiveOnly(event.target.checked)}
                    />
                    <span className={containerStyles.slider} />
                    <span className={`font14-b text-secondary ${containerStyles.switchLabel}`}>Only Active Policies</span>
                  </label>
                </div>

                <div className={containerStyles.filterSelect}>
                  <SelectDropdown
                    name="status"
                    options={statusOptions}
                    label="Status"
                    placeholder="&nbsp;"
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
              items={filteredPolicies}
              isLoading={isLoadingOverride ?? isUserPolicyLoading}
              threshold={6}
              renderLoading={() => (
                <div
                  className={`${containerStyles.policyList} ${containerStyles.policyGrid}`}
                >
                  {Array.from({ length: 3 }).map((_, index) => (
                    <div
                      key={`policy-skeleton-${index}`}
                      className={`${cardStyles.insuranceCard} ${cardStyles.skeletonCard}`}
                    >
                      <div className={cardStyles.cardHeader}>
                        <div className={cardStyles.headerLeft}>
                          <div
                            className={`${cardStyles.skeletonBlock} ${cardStyles.skeletonLogo}`}
                          />
                          <div
                            className={`${cardStyles.skeletonBlock} ${cardStyles.skeletonTitle}`}
                          />
                        </div>
                        <div
                          className={`${cardStyles.skeletonBlock} ${cardStyles.skeletonBadge}`}
                        />
                      </div>

                      <div
                        className={`${cardStyles.skeletonBlock} ${cardStyles.skeletonLine}`}
                      />
                      <div
                        className={`${cardStyles.skeletonBlock} ${cardStyles.skeletonLineShort}`}
                      />

                      <div className={cardStyles.detailsGrid}>
                        {Array.from({ length: 4 }).map((__, detailIndex) => (
                          <div key={detailIndex} className={cardStyles.detailItem}>
                            <span
                              className={`${cardStyles.skeletonBlock} ${cardStyles.skeletonLabel}`}
                            />
                            <span
                              className={`${cardStyles.skeletonBlock} ${cardStyles.skeletonValue}`}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              renderGrid={() => (
                <div
                  className={`${containerStyles.policyList} ${containerStyles.policyGrid}`}
                >
                  {filteredPolicies.map((policy) => {
                    const status = resolveStatus(policy);
                    const canDownloadPolicy =
                      !!policy?.policyCopy &&
                      hasDocumentPermissionForItem({
                        currentClient,
                        currentCompanyPermission,
                        item: policy,
                        permissionKey: PERMISSION.READ_POLICY_FILE,
                      });
                    return (
                    <div key={policy.id} className={cardStyles.insuranceCard}>
                      <div className={cardStyles.cardHeader}>
                        <div className={cardStyles.headerLeft}>
                          <div className={cardStyles.logo}>
                            <i>
                              {shouldUseDirectSdtIcon ? null : (
                                <Image
                                  src={getPolicyLogoSrc(policy)}
                                  alt={
                                    policy?.insurer_data?.name ||
                                    policy?.product_data?.name ||
                                    "Policy Icon"
                                  }
                                  width={60}
                                  height={30}
                                />
                              )}
                            </i>
                          </div>
                         
                        </div>
                         <div className={cardStyles.statusMeta}>
                          <div
                            className={`${cardStyles.statusBadge} font14-m ${status.className}`}
                          >
                            {status.label}
                          </div>
                          {status.showInfoIcon ? (
                            <PolicyStatusInfoTooltip
                              text={POLICY_ISSUANCE_TOOLTIP}
                              className={cardStyles.statusInfoIcon}
                              tooltipId={`policy-status-info-grid-${policy?.id || "unknown"}`}
                            />
                          ) : null}
                        </div>
                        
                       
                      </div>
                       <div className={cardStyles.headerMeta}>
                            <h3 className={"font20-b"}>{policy.product_data.name}</h3>
                            <div className={cardStyles.metaRow}>
                              <span className={cardStyles.metaLabel}>Policy Number</span>
                              <span className={cardStyles.metaValue}>{getPolicyNumberDisplay(policy)}</span>
                            </div>
                            <div className={cardStyles.metaRow}>
                              <span className={cardStyles.metaLabel}>Insured Name</span>
                              <span className={cardStyles.metaValue}>{policy.companyName}</span>
                            </div>
                          </div>

                      <div className={cardStyles.cardDivider} />

                      <div className={cardStyles.detailsGrid}>
                        <div className={cardStyles.detailItem}>
                          <span className={cardStyles.detailLabel}>Net Premium</span>
                          <span className={cardStyles.detailValue}>₹{policy.premium}</span>
                        </div>
                        {!hideSumInsured ? (
                          <div className={cardStyles.detailItem}>
                            <span className={cardStyles.detailLabel}>Sum insured</span>
                            <span className={cardStyles.detailValue}>
                              {policy.limitOfLiability || policy.totalSumInsured ?  `₹ ${policy.limitOfLiability || policy.totalSumInsured}`: 'As per Policy Schedule'}
                            </span>
                          </div>
                        ) : <div></div>}
                         <div className={cardStyles.detailItem}>
                          <span className={cardStyles.detailLabel}>Start date</span>
                          <span className={cardStyles.detailValue}>
                            {policy.policyStartDate
                              ? dayjs(policy.policyStartDate).format("DD MMM YYYY")
                              : ""}
                          </span>
                        </div>
                        {!isSingleTransitPolicy(policy) ? (
                          <div className={cardStyles.detailItem}>
                            <span className={cardStyles.detailLabel}>End date</span>
                            <span className={cardStyles.detailValue}>
                              {policy.policyEndDate
                                ? dayjs(policy.policyEndDate).format("DD MMM YYYY")
                                : ""}
                            </span>
                          </div>
                        ) : <div />}
                      </div>

                      <div className={cardStyles.policyCardFtr}>
                        {showPolicyCopyDownload ? (
                          <button
                            type="button"
                            className={cardStyles.footerDownloadBtn}
                            onClick={(event) => handleDownloadPolicyCopy(policy, event)}
                            disabled={!canDownloadPolicy}
                            aria-label="Download policy copy"
                            title={
                              !policy?.policyCopy
                                ? "Policy copy not available"
                                : canDownloadPolicy
                                  ? "Download Policy Copy"
                                  : "You do not have permission to download this policy copy"
                            }
                          >
                            <span>Download</span>
                            <i><DownloadIcon /></i>
                          </button>
                        ) : null}
                        <button
                          type="button"
                          className={cardStyles.footerViewBtn}
                          onClick={() => handleActionClick(policy)}
                        >
                          <span>{actionLabel}</span>
                          <i><ArrowIcon /></i>
                        </button>
                      </div>
                    </div>
                    );
                  })}
                </div>
              )}
              renderTable={() => (
                <DashboardTable
                  className={tableStyles.policyTable}
                  columns={[
                    {
                      key: "policyNumber",
                      header: "Policy Number",
                      headerClassName: tableStyles.policyColNumber,
                      cellClassName: tableStyles.policyColNumber,
                      render: (policy) => getPolicyNumberDisplay(policy),
                    },
                    {
                      key: "policyName",
                      header: "Policy Name",
                      headerClassName: tableStyles.policyColName,
                      cellClassName: tableStyles.policyColName,
                      render: (policy) => policy?.product_data?.name || "-",
                    },
                    // {
                    //   key: "insurer",
                    //   header: "Insurer Name",
                    //   headerClassName: tableStyles.policyColInsurer,
                    //   cellClassName: tableStyles.policyColInsurer,
                    //   render: (policy) => renderInsurerCell(policy),
                    // },
                    {
                      key: "company",
                      header: "Insured Name",
                      headerClassName: tableStyles.policyColCompany,
                      cellClassName: tableStyles.policyColCompany,
                      render: (policy) => policy?.companyName || "-",
                    },
                    {
                      key: "policyPeriod",
                      header: "Policy Period",
                      headerClassName: tableStyles.policyColStart,
                      cellClassName: tableStyles.policyColStart,
                      render: (policy) => {
                        const start = policy?.policyStartDate
                          ? dayjs(policy.policyStartDate).format("DD MMM YYYY")
                          : "-";
                        if (isSingleTransitPolicy(policy)) {
                          return start;
                        }
                        const end = policy?.policyEndDate
                          ? dayjs(policy.policyEndDate).format("DD MMM YYYY")
                          : "-";
                        return `${start} - ${end}`;
                      },
                    },
                    // {
                    //   key: "startDate",
                    //   header: "Policy Start Date",
                    //   headerClassName: tableStyles.policyColStart,
                    //   cellClassName: tableStyles.policyColStart,
                    //   render: (policy) =>
                    //     policy?.policyStartDate
                    //       ? dayjs(policy.policyStartDate).format("DD MMM YYYY")
                    //       : "-",
                    // },
                    // {
                    //   key: "endDate",
                    //   header: "Policy End Date",
                    //   headerClassName: tableStyles.policyColEnd,
                    //   cellClassName: tableStyles.policyColEnd,
                    //   render: (policy) =>
                    //     policy?.policyEndDate
                    //       ? dayjs(policy.policyEndDate).format("DD MMM YYYY")
                    //       : "-",
                    // },
                    ...(!hideSumInsured
                      ? [
                          {
                            key: "sumInsured",
                            header: "Sum Insured",
                            headerClassName: tableStyles.policyColSumInsured,
                            cellClassName: tableStyles.policyColSumInsured,
                            render: (policy) =>
                              formatCurrency(
                                policy?.limitOfLiability ||
                                  policy?.totalSumInsured,
                              ),
                          },
                        ]
                      : []),
                    {
                      key: "premium",
                      header: "Premium",
                      headerClassName: tableStyles.policyColPremium,
                      cellClassName: tableStyles.policyColPremium,
                      render: (policy) => formatCurrency(policy?.premium),
                    },
                    {
                      key: "status",
                      header: "Status",
                      headerClassName: tableStyles.policyColStatus,
                      cellClassName: tableStyles.policyColStatus,
                      render: (policy) => {
                        const status = resolveStatus(policy);
                        return (
                          <div className={containerStyles.statusMeta}>
                            <StatusBadge
                              label={status.label}
                              tone={getPolicyStatusTone(status.label)}
                            />
                            {status.showInfoIcon ? (
                              <PolicyStatusInfoTooltip
                                text={POLICY_ISSUANCE_TOOLTIP}
                                className={containerStyles.statusInfoIcon}
                                tooltipId={`policy-status-info-table-${policy?.id || "unknown"}`}
                              />
                            ) : null}
                          </div>
                        );
                      },
                    },
                    {
                      key: "action",
                      header: "Action",
                      headerClassName: tableStyles.policyColAction,
                      cellClassName: tableStyles.policyColAction,
                      render: (policy) => (
                        <div className={tableStyles.actionControls}>
                          <ButtonItem
                            title={actionLabel}
                            variante="violet"
                            size="extraSmall"
                            rightIcon={<ArrowRight />}
                            onClick={() => handleActionClick(policy)}
                            className={tableStyles.actionButton}
                          />
                          {showPolicyCopyDownload ? (
                            <button
                              type="button"
                              className={tableStyles.downloadIconButton}
                              onClick={(event) => handleDownloadPolicyCopy(policy, event)}
                              disabled={
                                !policy?.policyCopy ||
                                !hasDocumentPermissionForItem({
                                  currentClient,
                                  currentCompanyPermission,
                                  item: policy,
                                  permissionKey: PERMISSION.READ_POLICY_FILE,
                                })
                              }
                              aria-label="Download policy copy"
                              title={
                                !policy?.policyCopy
                                  ? "Policy copy not available"
                                  : hasDocumentPermissionForItem({
                                      currentClient,
                                      currentCompanyPermission,
                                      item: policy,
                                      permissionKey: PERMISSION.READ_POLICY_FILE,
                                    })
                                    ? "Download Policy Copy"
                                    : "You do not have permission to download this policy copy"
                              }
                            >
                              <DownloadIcon />
                            </button>
                          ) : null}
                        </div>
                      ),
                    },
                  ]}
                  rows={filteredPolicies}
                  rowKey={(row, index) => row?.id ?? `policy-${index}`}
                />
              )}
              renderEmpty={() => hasActiveFilters ? (
                <div className={containerStyles.emptyState}>
                  <i>
                    <EmptyIcon />
                  </i>
                  <p className="font16-m text-secondaryLight">
                    It looks like the the filters you have applied do not
                    co-relate to any specific Policy. You can reset your filters
                    or try other filters.
                  </p>
                  <ButtonItem
                    title="Reset all Filters"
                    variante="secondary"
                    size="medium"
                    onClick={handleResetFilters}
                  />
                </div>
              ) : (
                <div className={containerStyles.emptyState}>
                  <ShieldIcon/>
                  <p className="font16-m text-secondaryLight">
                    No policies found. Please check back later or contact support if you think this is an error.
                  </p>
                </div>
              )}
            />
          </div>
        </div>
      </div>
    </div >
  );
}

const ArrowIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M5.5 3L10.5 8L5.5 13" stroke="currentColor" stroke-width="1.64719" stroke-linecap="round" stroke-linejoin="round" />
  </svg>
);

const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M7.84923 1.5C8.10322 1.53959 8.36266 1.5607 8.61119 1.61876C10.1651 1.98032 11.3285 2.84067 12.0195 4.23413C12.8552 5.92053 12.6831 7.55678 11.6344 9.11386C11.5962 9.17192 11.547 9.22734 11.5033 9.28277C11.4596 9.33819 11.4159 9.39361 11.364 9.45959C11.3941 9.49126 11.4214 9.52029 11.4514 9.55196C12.3909 10.4941 13.3304 11.4389 14.2671 12.3811C14.5211 12.6371 14.5675 12.9327 14.4009 13.2019C14.1988 13.5265 13.7318 13.6004 13.4314 13.3549C13.385 13.318 13.3413 13.2758 13.3003 13.2335C12.3609 12.2914 11.4214 11.3466 10.4847 10.4044C10.4574 10.3754 10.4382 10.3411 10.4273 10.3279C10.1051 10.4915 9.82103 10.663 9.51515 10.7871C8.14418 11.3466 6.77048 11.3466 5.41863 10.7343C4.00669 10.093 3.08361 9.02941 2.67942 7.57262C2.32166 6.28209 2.49917 5.04434 3.20651 3.89368C3.95754 2.67705 5.06087 1.91962 6.48919 1.60556C6.72132 1.55542 6.95892 1.53431 7.19379 1.5C7.41227 1.5 7.63075 1.5 7.84923 1.5ZM7.51605 9.92671C9.54519 9.94255 11.2084 8.33796 11.2248 6.35598C11.2412 4.39512 9.57797 2.77997 7.53517 2.76678C5.50056 2.75358 3.83737 4.35025 3.81825 6.33223C3.79914 8.29837 5.45959 9.91088 7.51605 9.92671Z" fill="currentColor" />
  </svg>
);
