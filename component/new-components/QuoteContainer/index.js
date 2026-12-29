import React, { useMemo, useState } from "react";
import dayjs from "dayjs";
import DashboardListView from "@/component/new-components/DashboardListView";
import DashboardTable, { StatusBadge } from "@/component/new-components/DashboardTable";
import tableStyles from "@/component/new-components/DashboardTable/DashboardTable.module.css";
import ButtonItem from "@/component/v3/Button";
import ArrowRight from "@/component/v3/Icons/ArrowRight";
import SelectDropdown from "@/component/v4/FormElements/SelectDropdown";
import EmptyIcon from "@/pages/dashboard/components/Icons/EmptyIcon";
import ShieldIcon from "@/component/v4/ShieldIcon";
import ActionDots from "@/pages/dashboard/components/Icons/ActionDots";
import ActionArrowDown from "@/pages/dashboard/components/Icons/ActionArrowDown";
import containerStyles from "@/component/new-components/PoliciesContainer/PoliciesContainer.module.css";
import claimStyles from "@/component/new-components/ClaimsContainer/ClaimsContainer.module.css";
import styles from "./QuoteContainer.module.css";
import { numberWithCommas } from "@/utils";
import ClaimsCard from "../ClaimsCard";

export default function QuoteContainer({
  items = [],
  isLoading = false,
  onAction = () => { },
  internalScroll = true,
  forceGridView = false,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [filterYear, setFilterYear] = useState("all");
  const [showActiveOnly, setShowActiveOnly] = useState(true);
  const [isMobileSortOpen, setIsMobileSortOpen] = useState(false);

  const hasActiveFilters = searchTerm.trim() !== "" || statusFilter !== "all" || filterYear !== "all" || showActiveOnly !== true;

  const statusOptions = [
    { name: "All", value: "all" },
    { name: "Active", value: "progress" },
    { name: "Expired", value: "expired", disabled: showActiveOnly },
  ];

  const yearOptions = useMemo(() => {
    const years = Array.from(
      new Set(
        items
          .map((item) => {
            const parsed = item?.updatedAt ? dayjs(item.updatedAt) : null;
            return parsed && parsed.isValid() ? String(parsed.year()) : null;
          })
          .filter(Boolean),
      ),
    ).sort((a, b) => Number(b) - Number(a));
    return [{ name: "All", value: "all" }, ...years.map((year) => ({ name: year, value: year }))];
  }, [items]);

  const filteredItems = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return items.filter((item) => {
      const matchesActive = showActiveOnly ? String(item?.statusType) !== "expired" : true;
      const matchesStatus =
        statusFilter === "all" ? true : String(item?.statusType) === String(statusFilter);
      const itemYear = item?.updatedAt && dayjs(item.updatedAt).isValid()
        ? String(dayjs(item.updatedAt).year())
        : "all";
      const matchesYear = filterYear === "all" ? true : itemYear === filterYear;
      const matchesDetails = Array.isArray(item?.details)
        ? item.details.some((detail) =>
          String(detail?.value || "").toLowerCase().includes(query),
        )
        : false;
      if (!matchesActive || !matchesStatus || !matchesYear) return false;
      if (!query) return true;
      return (
        String(item?.title || "").toLowerCase().includes(query) ||
        String(item?.companyName || "").toLowerCase().includes(query) ||
        String(item?.limitLiability || "").toLowerCase().includes(query) ||
        String(item?.industry || "").toLowerCase().includes(query) ||
        String(item?.turnover || "").toLowerCase().includes(query) ||
        (Array.isArray(item?.quoteItems)
          ? item.quoteItems.some((quoteItem) =>
            String(quoteItem?.insurerName || "").toLowerCase().includes(query),
          )
          : false) ||
        matchesDetails
      );
    });
  }, [filterYear, items, searchTerm, showActiveOnly, statusFilter]);

  const handleResetFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
    setFilterYear("all");
    setShowActiveOnly(true);
  };

  const renderGrid = () => (
    <div className={`${containerStyles.policyList} ${containerStyles.policyGrid}`}>
      {filteredItems.map((item) => (
        <>
        {/* <div key={item.id} className={styles.quoteCard}>
          <div className={styles.quoteCardHeader}>
            <div>
              <h3 className="font20-b">{item.title || "Quote"}</h3>
              <p className="font14-m text-gray-light">{item.companyName || "-"}</p>
              <p className="font12-m text-gray-light">
                Last updated: {item.updatedAt ? dayjs(item.updatedAt).format("DD MMM YYYY") : "-"}
              </p>
            </div>
            <StatusBadge
              label={item.statusType === "expired" ? "Expired" : "Active"}
              tone={item.statusType === "expired" ? "statusFiled" : "statusSettled"}
            />
          </div>

          <div className={styles.quoteMeta}>
            <p className="font14-m"><strong>Limit of Liability:</strong> {item.limitLiability || "-"}</p>
            <p className="font14-m"><strong>Industry:</strong> {item.industry || "-"}</p>
            <p className="font14-m"><strong>Annual Turnover:</strong> {item.turnover || "-"}</p>
          </div>

          {Array.isArray(item?.quoteItems) && item.quoteItems.length > 0 ? (
            <div className={styles.quoteItems}>
              {item.quoteItems.map((quoteItem) => (
                <div key={quoteItem.id} className={styles.quoteItemRow}>
                  <div className={styles.quoteItemPartner}>
                    {quoteItem?.insurerImage ? (
                      <span className={styles.quoteItemLogo}>
                        <Image
                          src={quoteItem.insurerImage}
                          alt={quoteItem.insurerName || "Insurer"}
                          width={32}
                          height={20}
                        />
                      </span>
                    ) : null}
                    <span className="font14-m">{quoteItem?.insurerName || "-"}</span>
                  </div>
                  <span className={`${styles.quoteItemPremium} font14-b`}>
                    ₹ {numberWithCommas(quoteItem?.premium || 0)}
                  </span>
                </div>
              ))}
            </div>
          ) : null}

          <ButtonItem
            title="Download Quote"
            variante="secondary"
            size="medium"
            rightIcon={<ArrowRight />}
            onClick={() => onAction(item)}
          />
        </div> */}
        <ClaimsCard
          key={item.id}
          icon={item?.icon || null}
          title={item.title || "Quote"}
          extraInfo={`Last updated: ${item.updatedAt ? dayjs(item.updatedAt).format("DD MMM YYYY") : "-"}`}
          status={item?.statusType === "expired" ? "Expired" : "Active"}
          details={item?.details || [
            {
              id: "limit-of-liability",
              label: "Coverage",
              value: item.limitLiability || "-",
            },
            {
              id: "industry",
              label: "Industry",
              value: item.industry || "-",
            },
            {
              id: "annual-turnover",
              label: "Annual Turnover",
              value: item.turnover || "-",
            },
          ]}
          onAction={() => onAction(item)}
          actionLabel="Download Quote"
          actionHide={!item?.quoteFileUrls?.length}
        />
        </>
      ))}
    </div>
  );

  const renderTable = () => (
    <DashboardTable
      columns={[
        { key: "product", header: "Product", render: (row) => row?.title || "-" },
        { key: "company", header: "Company", render: (row) => row?.companyName || "-" },
        { key: "lol", header: "Coverage", render: (row) => row?.limitLiability || "-" },
        { key: "industry", header: "Industry", render: (row) => row?.industry || "-" },
        { key: "turnover", header: "Annual Turnover", render: (row) => row?.turnover || "-" },
        {
          key: "updatedAt",
          header: "Last Updated",
          render: (row) => (row?.updatedAt ? dayjs(row.updatedAt).format("DD/MM/YYYY") : "-"),
        },
        {
          key: "status",
          header: "Status",
          render: (row) => (
            <StatusBadge
              label={row?.statusType === "expired" ? "Expired" : "Active"}
              tone={row?.statusType === "expired" ? "statusFiled" : "statusSettled"}
            />
          ),
        },
        {
          key: "action",
          header: "Actions",
          render: (row) =>
            row?.quoteFileUrls?.length ? (
              <ButtonItem
                title="Download"
                variante="secondary"
                size="extraSmall"
                rightIcon={<ArrowRight />}
                onClick={() => onAction(row)}
                className={tableStyles.actionButton}
              />
            ) : null,
        },
      ]}
      rows={filteredItems}
      rowKey={(row, idx) => row?.id ?? `quote-${idx}`}
    />
  );

  return (
    <div className={containerStyles.policyCardBlock}>
      <div className={containerStyles.container}>
        <div
          className={`${containerStyles.policyCardContent} ${internalScroll ? containerStyles.policyCardContentScroll : ""
            }`}
        >
          <div className={containerStyles.containerHeader}>
            <div className={containerStyles.headerControls}>
              <div className={containerStyles.searchBox}>
                <input
                  type="search"
                  placeholder="Search by product, company, or insurer"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  className="font12-m"
                />
                <i><SearchIcon /></i>
              </div>
            </div>
            <div className={containerStyles.hdrActnMblBtn}>
              <button
                className="font14-b text-secondary"
                type="button"
                onClick={() => setIsMobileSortOpen((prev) => !prev)}
              >
                Sort & Filter <i><ActionDots /></i>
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
                <div className={containerStyles.filterSwitch}>
                  <label>
                    <input
                      type="checkbox"
                      checked={showActiveOnly}
                      onChange={(event) => setShowActiveOnly(event.target.checked)}
                    />
                    <span className={containerStyles.slider} />
                    <span className={`font14-b text-secondary ${containerStyles.switchLabel}`}>Only Active Quotes</span>
                  </label>
                </div>

                <div className={containerStyles.filterSelect}>
                  <SelectDropdown
                    name="status"
                    options={statusOptions}
                    label="Status"
                    placeholder="&nbsp;"
                    value={statusFilter}
                    onChange={setStatusFilter}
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
                <ButtonItem title="Reset All" variante="ghost" size="medium" onClick={handleResetFilters} />
                <ButtonItem title="Apply Changes" variante="orange" size="medium" onClick={() => setIsMobileSortOpen(false)} />
              </div>
            </div>
            {isMobileSortOpen && <div className={containerStyles.headerActionOverlay}></div>}
          </div>

          <div className={internalScroll ? containerStyles.scrollArea : undefined}>
            <DashboardListView
              items={filteredItems}
              isLoading={isLoading}
              threshold={forceGridView ? Number.POSITIVE_INFINITY : 6}
              renderLoading={() => (
                <div className={claimStyles.claimsGrid}>
                  {Array.from({ length: 3 }).map((_, index) => (
                    <div key={`quote-skeleton-${index}`} className={claimStyles.skeletonCard} />
                  ))}
                </div>
              )}
              renderGrid={renderGrid}
              renderTable={renderTable}
              renderEmpty={() => hasActiveFilters ? (
                <div className={containerStyles.emptyState}>
                  <i><EmptyIcon /></i>
                  <p className="font16-m text-secondaryLight">
                    It looks like the filters do not match any quote document.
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
                    You have no quote documents yet. Once quotes are generated, they will appear here for you to review and download.
                  </p>
                </div>
              )}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M7.84923 1.5C8.10322 1.53959 8.36266 1.5607 8.61119 1.61876C10.1651 1.98032 11.3285 2.84067 12.0195 4.23413C12.8552 5.92053 12.6831 7.55678 11.6344 9.11386C11.5962 9.17192 11.547 9.22734 11.5033 9.28277C11.4596 9.33819 11.4159 9.39361 11.364 9.45959C11.3941 9.49126 11.4214 9.52029 11.4514 9.55196C12.3909 10.4941 13.3304 11.4389 14.2671 12.3811C14.5211 12.6371 14.5675 12.9327 14.4009 13.2019C14.1988 13.5265 13.7318 13.6004 13.4314 13.3549C13.385 13.318 13.3413 13.2758 13.3003 13.2335C12.3609 12.2914 11.4214 11.3466 10.4847 10.4044C10.4574 10.3754 10.4382 10.3411 10.4273 10.3279C10.1051 10.4915 9.82103 10.663 9.51515 10.7871C8.14418 11.3466 6.77048 11.3466 5.41863 10.7343C4.00669 10.093 3.08361 9.02941 2.67942 7.57262C2.32166 6.28209 2.49917 5.04434 3.20651 3.89368C3.95754 2.67705 5.06087 1.91962 6.48919 1.60556C6.72132 1.55542 6.95892 1.53431 7.19379 1.5C7.41227 1.5 7.63075 1.5 7.84923 1.5ZM7.51605 9.92671C9.54519 9.94255 11.2084 8.33796 11.2248 6.35598C11.2412 4.39512 9.57797 2.77997 7.53517 2.76678C5.50056 2.75358 3.83737 4.35025 3.81825 6.33223C3.79914 8.29837 5.45959 9.91088 7.51605 9.92671Z" fill="currentColor" />
  </svg>
);
