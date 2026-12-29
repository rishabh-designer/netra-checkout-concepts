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

import DashboardContext from "@/ContextAPI/DashboardContext";
import SelectDropdown from "@/component/v4/FormElements/SelectDropdown";

import containerStyles from "./ProposalPoliciesContainer.module.css";
import cardStyles from "../PoliciesCard/PoliciesCard.module.css";
import EmptyIcon from "@/pages/dashboard/components/Icons/EmptyIcon";
import ShieldIcon from "@/component/v4/ShieldIcon";
import ActionDots from "@/pages/dashboard/components/Icons/ActionDots";
import ActionArrowDown from "@/pages/dashboard/components/Icons/ActionArrowDown";

export default function ProposalPoliciesContainer({
  policyFilter,
  actionLabel = "View Policy",
  onAction,
  items,
  isLoading: isLoadingOverride,
  getPolicyStatusOverride,
  metrics: metricsProp,
  internalScroll = false,
  searchPlaceholder = "Search Raheja Policy",
  initialSearchTerm = "",
  switchMode = "checkbox",
  switchLabel = "Show Active Policies",
  switchOptions = [],
  switchDefaultValue = "all",
  switchToggleFilter,
  statusOptionsOverride,
  yearOptionsOverride,
  getFilterStatus,
  getFilterYear,
  getSwitchBucket,
  isActionVisible,
  isActionDisabled,
}) {
  const router = useRouter();
  const { currentClient, businessSelectValue } = useContext(StateContext);
  const { userPolicyList, fetchUserPolicy, isUserPolicyLoading } =
    useContext(DashboardContext);
  const now = dayjs();
  const [searchTerm, setSearchTerm] = useState(initialSearchTerm);
  const [isMobileSortOpen, setIsMobileSortOpen] = useState(false);
  const [showActiveOnly, setShowActiveOnly] = useState(true);
  const [switchValue, setSwitchValue] = useState(switchDefaultValue);
  const [statusFilter, setStatusFilter] = useState("all");
  const [filterYear, setFilterYear] = useState("all");

  const hasActiveFilters = searchTerm.trim() !== "" || statusFilter !== "all" || filterYear !== "all" || showActiveOnly !== true;

  const statusOptions = statusOptionsOverride || [
    { name: "All", value: "all" },
    { name: "Active", value: "Active" },
    { name: "Expired", value: "Expired", disabled: showActiveOnly },
    { name: "Expiring Soon", value: "Expiring Soon" },
    { name: "Pending Info", value: "Pending Info" },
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

  useEffect(() => {
    setSearchTerm(initialSearchTerm || "");
  }, [initialSearchTerm]);

  const handlePolicyClick = (policy) => {
    if (!policy?.id) return;
    router.push(`/dashboard/policy-details?policyId=${policy.id}`);
  };

  const getPolicyStatus = (policy) => {
    const startDate = policy?.policyStartDate
      ? dayjs(policy.policyStartDate)
      : null;
    const endDate = policy?.policyEndDate ? dayjs(policy.policyEndDate) : null;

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

    if (hasValidEnd) {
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
      return { label: "Pending Info", className: cardStyles.statusPending };
    }

    if (withinDateRange) {
      return { label: "Active", className: cardStyles.statusActive };
    }

    return { label: "Pending Info", className: cardStyles.statusPending };
  };

  const getPolicyStatusTone = (label) => {
    if (label === "Active") return "statusActive";
    if (label === "Expired") return "statusInactive";
    if (label === "Expiring Soon") return "statusExpiring";
    if (label === "Available") return "statusActive";
    if (label === "In Progress") return "statusInProgress";
    if (label === "Pending") return "statusPending";
    if (label === "Pending Sign") return "statusPending";
    if (label === "Not Started") return "statusPending";
    if (label === "Pending Info") return "statusPending";
    return "statusPending";
  };

  const getGridStatusClassKey = (label) => {
    return getPolicyStatusTone(label);
  };

  const getStatusClassName = (label) => {
    return cardStyles[getGridStatusClassKey(label)] || cardStyles.statusPending;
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
    value || value === 0 ? `₹ ${value}` : "-";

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
      .map((policy) =>
        typeof getFilterYear === "function"
          ? getFilterYear(policy)
          : getPolicyYear(policy)
      )
      .filter((year) => year !== null);
    return Array.from(new Set(years)).sort((a, b) => b - a);
  }, [basePolicyList, getFilterYear]);

  const yearOptions = useMemo(() => {
    if (yearOptionsOverride?.length) {
      return yearOptionsOverride;
    }
    const uniqueYears = availableYears.map((year) => ({
      name: String(year),
      value: String(year),
    }));

    return [{ name: "All", value: "all" }, ...uniqueYears];
  }, [availableYears, yearOptionsOverride]);

  const filteredPolicies = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return basePolicyList.filter((policy) => {
      const status =
        typeof getFilterStatus === "function"
          ? getFilterStatus(policy)
          : resolveStatus(policy).label;
      const endDate = policy?.policyEndDate ? dayjs(policy.policyEndDate) : null;
      const isNotExpired =
        endDate && endDate.isValid() && !endDate.isBefore(now, "day");
      const matchesActive =
        switchMode === "checkbox"
          ? showActiveOnly
            ? isNotExpired
            : true
          : switchMode === "single"
            ? showActiveOnly
              ? statusFilter !== "all"
                ? true
                : typeof switchToggleFilter === "function"
                  ? switchToggleFilter(policy)
                  : true
              : true
            : true;
      const year =
        typeof getFilterYear === "function"
          ? getFilterYear(policy)
          : getPolicyYear(policy);
      const matchesYear =
        filterYear === "all" ? true : year === Number(filterYear);
      const matchesStatus =
        statusFilter === "all" ? true : status === statusFilter;
      const switchBucket =
        typeof getSwitchBucket === "function"
          ? getSwitchBucket(policy)
          : "all";
      const matchesSwitch =
        switchMode === "options"
          ? switchValue === "all"
            ? true
            : switchBucket === switchValue
          : true;

      if (!matchesActive || !matchesYear || !matchesStatus || !matchesSwitch) {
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
  }, [
    basePolicyList,
    filterYear,
    getFilterStatus,
    getFilterYear,
    getSwitchBucket,
    searchTerm,
    showActiveOnly,
    statusFilter,
    switchMode,
    switchToggleFilter,
    switchValue,
  ]);

  const handleResetFilters = () => {
    setSearchTerm("");
    setShowActiveOnly(true);
    setSwitchValue(switchDefaultValue);
    setStatusFilter("all");
    setFilterYear("all");
  };

  const handleActionClick = (policy) => {
    if (typeof isActionVisible === "function" && !isActionVisible(policy)) {
      return;
    }
    if (typeof isActionDisabled === "function" && isActionDisabled(policy)) {
      return;
    }
    if (onAction) {
      onAction(policy);
      return;
    }
    handlePolicyClick(policy);
  };

  const getActionLabelForPolicy = (policy) =>
    typeof actionLabel === "function" ? actionLabel(policy) : actionLabel;

  return (
    <div className={containerStyles.policyCardBlock}>
      <div className={containerStyles.container}>
        <div className={`${containerStyles.policyCardContent} ${internalScroll ? containerStyles.policyCardContentScroll : ""}`}>
          <div className={containerStyles.containerHeader}>
            <div className={containerStyles.headerControls}>
              <div className={containerStyles.searchBox}>
                <input
                  type="search"
                  placeholder={searchPlaceholder}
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
                <button type="button" onClick={() => setIsMobileSortOpen((prev) => !prev)}>
                  <ActionArrowDown />
                </button>
                <h4 className="font24-b text-secondary">Sort and Filter</h4>
              </div>
              <div className={containerStyles.headerActionBody}>
                {switchMode === "options" ? (
                  <div className={containerStyles.switchOptions}>
                    {switchOptions.map((item) => (
                      <button
                        type="button"
                        key={item.value}
                        className={`font14-m ${
                          switchValue === item.value
                            ? containerStyles.switchOptionActive
                            : ""
                        }`}
                        onClick={() => setSwitchValue(item.value)}
                      >
                        {item.name}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className={containerStyles.filterSwitch}>
                    <label>
                      <input
                        type="checkbox"
                        checked={showActiveOnly}
                        onChange={(event) => setShowActiveOnly(event.target.checked)}
                      />
                      <span className={containerStyles.slider} />
                      <span className={`font14-b text-secondary ${containerStyles.switchLabel}`}>
                        {switchLabel}
                      </span>
                    </label>
                  </div>
                )}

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
            {isMobileSortOpen && <div className={containerStyles.headerActionOverlay}></div>}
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
                    const gridStatusClass =
                      cardStyles[getGridStatusClassKey(status.label)] ||
                      cardStyles.statusPending;
                    const actionHidden = isActionVisible?.(policy) === false;
                    const actionDisabled = isActionDisabled?.(policy) === true;
                    return (
                    <div
                      key={policy.id}
                      className={cardStyles.insuranceCard}
                    >
                      <div className={cardStyles.cardHeader}>
                        <div className={cardStyles.headerLeft}>
                          <div className={cardStyles.logo}>
                            <i>
                              <Image
                                src={
                                  policy.insurer_data?.image ||
                                  policy.product_data.image
                                }
                                alt={
                                  policy.insurer_data?.name ||
                                  policy.product_data.name
                                }
                                width={60}
                                height={30}
                              />
                            </i>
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
                        </div>
                        <div className={cardStyles.statusMeta}>
                          <div
                            className={`${cardStyles.statusBadge} font14-m ${gridStatusClass}`}
                          >
                            {status.label}
                          </div>
                        </div>
                      </div>

                      <div className={cardStyles.cardDivider} />

                      <div className={cardStyles.detailsGrid}>
                        <div className={cardStyles.detailItem}>
                          <span className={cardStyles.detailLabel}>Net Premium</span>
                          <span className={cardStyles.detailValue}>₹ {policy.premium}</span>
                        </div>
                        <div className={cardStyles.detailItem}>
                          <span className={cardStyles.detailLabel}>Sum insured</span>
                          <span className={cardStyles.detailValue}>
                            ₹ {policy.limitOfLiability || policy.totalSumInsured}
                          </span>
                        </div>
                        <div className={cardStyles.detailItem}>
                          <span className={cardStyles.detailLabel}>End date</span>
                          <span className={cardStyles.detailValue}>
                            {policy.policyEndDate
                              ? dayjs(policy.policyEndDate).format("DD MMM YYYY")
                              : ""}
                          </span>
                        </div>
                        <div className={cardStyles.detailItem}>
                          <span className={cardStyles.detailLabel}>Start date</span>
                          <span className={cardStyles.detailValue}>
                            {policy.policyStartDate
                              ? dayjs(policy.policyStartDate).format("DD MMM YYYY")
                              : ""}
                          </span>
                        </div>
                      </div>

                      {!actionHidden ? (
                        <div className={cardStyles.policyCardFtr}>
                          <button
                            type="button"
                            className={cardStyles.footerViewBtn}
                            onClick={() => handleActionClick(policy)}
                            disabled={actionDisabled}
                          >
                            <span>{getActionLabelForPolicy(policy)}</span>
                            <i><ArrowIcon /></i>
                          </button>
                        </div>
                      ) : null}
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
                      header: "Policy No.",
                      headerClassName: tableStyles.policyColNumber,
                      cellClassName: tableStyles.policyColNumber,
                      render: (policy) => getPolicyNumberDisplay(policy),
                    },
                    {
                      key: "policyName",
                      header: "Policy",
                      headerClassName: tableStyles.policyColName,
                      cellClassName: tableStyles.policyColName,
                      render: (policy) => policy?.product_data?.name || "-",
                    },
                    {
                      key: "insurer",
                      header: "Insurer",
                      headerClassName: tableStyles.policyColInsurer,
                      cellClassName: tableStyles.policyColInsurer,
                      render: (policy) => renderInsurerCell(policy),
                    },
                    {
                      key: "company",
                      header: "Insured",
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
                    // {
                    //   key: "sumInsured",
                    //   header: "Sum Insured",
                    //   headerClassName: tableStyles.policyColSumInsured,
                    //   cellClassName: tableStyles.policyColSumInsured,
                    //   render: (policy) =>
                    //     formatCurrency(
                    //       policy?.limitOfLiability || policy?.totalSumInsured
                    //     ),
                    // },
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
                          <StatusBadge
                            label={status.label}
                            tone={getPolicyStatusTone(status.label)}
                          />
                        );
                      },
                    },
                    {
                      key: "action",
                      header: "Actions",
                      headerClassName: tableStyles.policyColAction,
                      cellClassName: tableStyles.policyColAction,
                      render: (policy) => {
                        if (isActionVisible?.(policy) === false) {
                          return null;
                        }

                        return (
                          <ButtonItem
                            title={getActionLabelForPolicy(policy)}
                            variante="violet"
                            size="extraSmall"
                            rightIcon={<ArrowRight />}
                            onClick={() => handleActionClick(policy)}
                            className={tableStyles.actionButton}
                            disabled={isActionDisabled?.(policy) === true}
                          />
                        );
                      },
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
                  <ShieldIcon />
                  <p className="font16-m text-secondaryLight">
                    You have no proposal documents yet. Once proposals are created, they will appear here for you to complete and track.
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
