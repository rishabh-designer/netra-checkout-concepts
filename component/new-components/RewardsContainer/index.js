import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import DashboardListView from "../DashboardListView";
import DashboardTable, { StatusBadge } from "../DashboardTable";
import ButtonItem from "@/component/v3/Button";
import SelectDropdown from "@/component/v4/FormElements/SelectDropdown";
import ContentModal from "@/component/new-components/ContentModal";
import RewardsCard from "../RewardsCard";
import EmptyIcon from "@/pages/dashboard/components/Icons/EmptyIcon";
import ActionArrowDown from "@/pages/dashboard/components/Icons/ActionArrowDown";
import ActionDots from "@/pages/dashboard/components/Icons/ActionDots";
import modalStyles from "@/component/new-components/ContentModal/style.module.css";
import tableStyles from "../DashboardTable/DashboardTable.module.css";
import containerStyles from "./RewardsContainer.module.css";
import ArrowRight from "@/component/v3/Icons/ArrowRight";
import CheckIcon from "@/component/v4/Icons/CheckIcon";
import CopyIcon from "@/component/v3/Icons/CopyIcon";
import { toast } from "react-toastify";

const RewardsContainer = ({
  rewards = [],
  isLoading = false,
  internalScroll = false,
  onRedeem,
  onLearnMore,
  redeemingRewardId = null,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [showRedeemedOnly, setShowRedeemedOnly] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [isMobileSortOpen, setIsMobileSortOpen] = useState(false);
  const [activeReward, setActiveReward] = useState(null);
  const [activeModal, setActiveModal] = useState(null);
  const [activeTab, setActiveTab] = useState("");
  const [isLearnMoreLoading, setIsLearnMoreLoading] = useState(false);
  const [isCodeUnlocked, setIsCodeUnlocked] = useState(false);

  const normalizedLearnMoreTabs = useMemo(() => {
    if (Array.isArray(activeReward?.learnMoreTabs) && activeReward.learnMoreTabs.length) {
      return activeReward.learnMoreTabs;
    }

    const legacyLearnMore = activeReward?.learnMore || {};
    const legacyMap = [
      { key: "whatYouGet", label: "What You Get" },
      { key: "howToUseIt", label: "How To Use It" },
      { key: "partnerInfo", label: "Partner Info" },
    ];

    return legacyMap
      .map((item) => ({
        key: item.key,
        label: item.label,
        points: Array.isArray(legacyLearnMore[item.key]) ? legacyLearnMore[item.key] : [],
      }))
      .filter((item) => item.points.length > 0);
  }, [activeReward]);

  const activeTabData = useMemo(
    () => normalizedLearnMoreTabs.find((tab) => tab.key === activeTab) || null,
    [activeTab, normalizedLearnMoreTabs],
  );

  const hasLearnMoreContent = (reward) => {
    if (!reward) return false;

    if (Array.isArray(reward?.learnMoreTabs)) {
      return reward.learnMoreTabs.some(
        (tab) => Array.isArray(tab?.points) && tab.points.length > 0,
      );
    }

    if (Array.isArray(reward?.learnMore)) {
      return reward.learnMore.some(
        (tab) => Array.isArray(tab?.points) && tab.points.length > 0,
      );
    }

    if (reward?.learnMore && typeof reward.learnMore === "object") {
      return Object.values(reward.learnMore).some(
        (points) => Array.isArray(points) && points.length > 0,
      );
    }

    return false;
  };

  const categoryOptions = useMemo(() => {
    const categories = rewards
      .map((reward) => reward?.category)
      .filter((category) => category);
    const unique = Array.from(new Set(categories)).sort();
    return [{ name: "All", value: "all" }, ...unique.map((cat) => ({ name: cat, value: cat }))];
  }, [rewards]);

  const filteredRewards = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return rewards.filter((reward) => {
      const isRedeemed = reward?.status === "Redeemed";
      const matchesRedeemed = showRedeemedOnly ? isRedeemed : true;
      const matchesCategory =
        categoryFilter === "all" ? true : reward?.category === categoryFilter;

      if (!matchesRedeemed || !matchesCategory) {
        return false;
      }

      if (!query) {
        return true;
      }

      const title = reward?.title || "";
      const provider = reward?.provider || "";
      const subtitle = reward?.subtitle || "";
      const category = reward?.category || "";
      return (
        title.toLowerCase().includes(query) ||
        provider.toLowerCase().includes(query) ||
        subtitle.toLowerCase().includes(query) ||
        category.toLowerCase().includes(query)
      );
    });
  }, [categoryFilter, rewards, searchTerm, showRedeemedOnly]);

  const handleResetFilters = () => {
    setSearchTerm("");
    setShowRedeemedOnly(false);
    setCategoryFilter("all");
  };

  const openModal = (type, reward) => {
    setActiveReward(reward);
    setActiveModal(type);
    setIsCodeUnlocked(false);
    const firstTabKey = reward?.learnMoreTabs?.[0]?.key || "whatYouGet";
    setActiveTab(firstTabKey);
  };

  const closeModal = () => {
    setActiveReward(null);
    setActiveModal(null);
    setIsCodeUnlocked(false);
  };

  const handleLearnMore = async (reward) => {
    openModal("learn", reward);
    if (typeof onLearnMore !== "function") {
      return;
    }

    setIsLearnMoreLoading(true);
    const enrichedReward = await onLearnMore(reward);
    setActiveReward(enrichedReward || reward);
    setActiveTab((enrichedReward || reward)?.learnMoreTabs?.[0]?.key || "whatYouGet");
    setIsLearnMoreLoading(false);
  };

  const handleRedeem = (reward) => {
    if (!reward) return;

    if (reward?.status === "Expired") {
      return;
    }

    if (reward?.status === "Redeemed") {
      if (reward?.redeemUrl) {
        window.open(reward.redeemUrl, "_blank", "noopener,noreferrer");
      }
      return;
    }

    if (typeof onRedeem === "function") {
      openModal("redeem", reward);
      return;
    }

    openModal("redeem", reward);
  };

  const handleUnlockCode = async () => {
    if (!activeReward || typeof onRedeem !== "function") {
      return;
    }
    const isSuccess = await onRedeem(activeReward);
    if (isSuccess !== false) {
      setIsCodeUnlocked(true);
      setActiveReward((prev) => (prev ? { ...prev, status: "Redeemed" } : prev));
    }
  };

  const handleVisitNow = () => {
    if (activeReward?.redeemUrl) {
      window.open(activeReward.redeemUrl, "_blank", "noopener,noreferrer");
      return;
    }
    closeModal();
  };

  const copyTextToClipboard = async (text) => {
    if (typeof window === "undefined") {
      throw new Error("Clipboard is unavailable.");
    }

    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }

    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.setAttribute("readonly", "");
    textArea.style.position = "fixed";
    textArea.style.opacity = "0";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    document.execCommand("copy");
    document.body.removeChild(textArea);
  };

  const handleCopyCode = async () => {
    const couponCode = activeReward?.couponCode;
    if (!isCodeUnlocked || !couponCode) {
      toast.error("Code is not available to copy.");
      return;
    }

    try {
      await copyTextToClipboard(couponCode);
      toast.success("Code copied.");
    } catch (error) {
      toast.error("Unable to copy code. Please copy manually.");
    }
  };

  const renderLoading = () => (
    <div className={containerStyles.rewardsGrid}>
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={`reward-skeleton-${index}`}
          className={containerStyles.skeletonCard}
        />
      ))}
    </div>
  );

  const renderGrid = () => (
    <div className={containerStyles.rewardsGrid}>
      {filteredRewards.map((reward) => (
        <RewardsCard
          key={reward.id}
          title={reward.title}
          subtitle={reward.subtitle}
          provider={reward.provider}
          providerImageUrl={reward.providerImageUrl}
          status={reward.status}
          icon={reward.icon}
          onLearnMore={() => handleLearnMore(reward)}
          onRedeem={() => handleRedeem(reward)}
          isRedeeming={String(redeemingRewardId || "") === String(reward?.id || "")}
          showLearnMore={hasLearnMoreContent(reward)}
        />
      ))}
    </div>
  );

  const getStatusTone = (status) => {
    if (status === "Redeemed") return "statusFiled";
    if (status === "Expired") return "statusInactive";
    return "statusActive";
  };

  const renderTable = () => (
    <DashboardTable
      columns={[
        {
          key: "title",
          header: "Reward",
          render: (reward) => (
            <div className={containerStyles.tableReward}>
              <span className="font14-b text-secondary">{reward.title}</span>
              <span className="font12-m text-gray-light">{reward.subtitle}</span>
            </div>
          ),
        },
        {
          key: "provider",
          header: "Provided By",
          render: (reward) => reward.provider || "-",
        },
        {
          key: "category",
          header: "Category",
          render: (reward) => reward.category || "-",
        },
        {
          key: "status",
          header: "Status",
          render: (reward) => (
            <StatusBadge label={reward.status} tone={getStatusTone(reward.status)} />
          ),
        },
        {
          key: "action",
          header: "Action",
          headerClassName: tableStyles.policyColAction,
          cellClassName: tableStyles.policyColAction,
          render: (reward) => (
            <div className={containerStyles.tableActions}>
              {hasLearnMoreContent(reward) ? (
                <ButtonItem
                  title="View Details"
                  variante="secondary"
                  size="extraSmall"
                  onClick={() => handleLearnMore(reward)}
                  className={tableStyles.actionButton}
                />
              ) : null}
              <ButtonItem
                title={
                  reward.status === "Expired"
                    ? "Expired"
                    : reward.status === "Redeemed"
                      ? "Visit Site"
                      : "Redeem Now"
                }
                variante={reward.status === "Redeemed" ? "blue" : "primary"}
                size="extraSmall"
                onClick={() => handleRedeem(reward)}
                className={tableStyles.actionButton}
                disabled={
                  reward.status === "Expired" ||
                  String(redeemingRewardId || "") === String(reward?.id || "")
                }
              />
            </div>
          ),
        },
      ]}
      rows={filteredRewards}
      rowKey={(row, index) => row?.id ?? `reward-${index}`}
    />
  );

  return (
    <>
      <div className={containerStyles.rewardsBlock}>
        <div className={containerStyles.container}>
          <div className={`${containerStyles.rewardsContent} ${internalScroll ? containerStyles.rewardsContentScroll : ""}`}>
            <div className={containerStyles.containerHeader}>
              <div className={containerStyles.headerControls}>
                <div className={containerStyles.searchBox}>
                  <input
                    className="font12-m"
                    type="search"
                    placeholder="Discover Rewards"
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
                  Sort & Filter <i><ActionDots /></i>
                </button>
              </div>
              <div
                className={`${containerStyles.headerActions} ${isMobileSortOpen ? containerStyles.headerActionsOpen : ""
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
                  <div className={containerStyles.filterSwitch}>
                    <label>
                      <input
                        type="checkbox"
                        checked={showRedeemedOnly}
                        onChange={(event) =>
                          setShowRedeemedOnly(event.target.checked)
                        }
                      />
                      <span className={containerStyles.slider} />
                      <span
                        className={`font14-b text-secondary ${containerStyles.switchLabel}`}
                      >
                        Show Redeemed Rewards
                      </span>
                    </label>
                  </div>

                  <div className={containerStyles.filterSelect}>
                    <SelectDropdown
                      name="category"
                      label="Browse by Reward Category"
                      placeholder="&nbsp;"
                      options={categoryOptions}
                      value={categoryFilter}
                      onChange={(value) => setCategoryFilter(value)}
                      isFilter={true}
                    />
                  </div>
                </div>
                <div className={containerStyles.headerActionFtr}>
                  <ButtonItem
                    title="Reset All"
                    variante="ghost"
                    size="medium"
                    onClick={() => { }}
                  />
                  <ButtonItem
                    title="Apply Changes"
                    variante="orange"
                    size="medium"
                    onClick={() => { }}
                  />
                </div>
              </div>
              {isMobileSortOpen && (
                <div className={containerStyles.headerActionOverlay}></div>
              )}
            </div>
            <div className={internalScroll ? containerStyles.scrollArea : undefined}>
              <DashboardListView
                items={filteredRewards}
                isLoading={isLoading}
                threshold={Infinity}
                renderLoading={renderLoading}
                renderGrid={renderGrid}
                renderTable={renderTable}
                renderEmpty={() => (
                  <div className={containerStyles.emptyState}>
                    <i>
                      <EmptyIcon />
                    </i>
                    <p className="font16-m text-secondaryLight">
                      It looks like the filters you have applied do not co-relate
                      to any specific reward. You can reset your filters or try
                      other filters.
                    </p>
                    <ButtonItem
                      title="Reset all Filters"
                      variante="secondary"
                      size="medium"
                      onClick={handleResetFilters}
                    />
                  </div>
                )}
              />
            </div>
          </div>
        </div>
      </div>

      <ContentModal
        show={activeModal === "learn"}
        handleClose={closeModal}
        isPreviewModal
        title={
          activeReward
            ? `Know More About ${activeReward.title}`
            : "View Details"
        }
      >
        <div className={containerStyles.lrnMoreMdlCntnt}>

          {/* Tabs */}
          <div className={containerStyles.tabRow}>
            {normalizedLearnMoreTabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                className={`${containerStyles.tabButton} ${activeTab === tab.key ? containerStyles.activeTab : ""
                  } font18-b`}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className={containerStyles.tabContentRow}>
            {isLearnMoreLoading ? (
              <div className={containerStyles.emptyTabState}>
                <p className="font16-m text-secondaryLight">
                  Loading View Details content...
                </p>
              </div>
            ) : activeTabData?.points?.length ? (
              <ul>
                {activeTabData.points.map((item, index) => (
                  <li key={`${activeTab}-${index}`}>
                    <i>
                      <CheckIcon />
                    </i>
                    <h4 className="font18-b text-secondary">
                      {item.title}
                    </h4>
                    <p className="font16-m text-black-regular">
                      {item.description}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <div className={containerStyles.emptyTabState}>
                <p className="font16-m text-secondaryLight">
                  No information available for this reward.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className={`justify-content-end ${modalStyles.modalFooter}`}>
          <ButtonItem
            title={
              activeReward?.status === "Redeemed"
                ? "Visit Site"
                : "Redeem Now"
            }
            variante="secondary"
            size="medium"
            rightIcon={<ArrowRight />}
            onClick={() => handleRedeem(activeReward)}
            className="w-auto"
            disabled={
              activeReward?.status === "Expired" ||
              String(redeemingRewardId || "") === String(activeReward?.id || "")
            }
          />
        </div>
      </ContentModal>

      <ContentModal
        show={activeModal === "redeem"}
        handleClose={closeModal}
        size="md"
        isPreviewModal={true}
        icon={activeReward?.icon}
        title={activeReward ? `Now get ${activeReward.title}` : "Redeem Reward"}
        description={
          activeReward
            ? `Provided by: <span class="text-black-regular">${activeReward.provider || "-"}</span>`
            : ""
        }
      >
        <div className={containerStyles.redeemMdlCntnt}>
          <div className={containerStyles.redeemMdlInput}>
            <div>
              <span className="font28-m">Code</span>
              {isCodeUnlocked ? (
                <i className="font28-m text-secondary">
                  {activeReward?.couponCode || "-"}
                  {/* <button
                    type="button"
                    title="Copy Code"
                    aria-label="Copy Code"
                    className={containerStyles.copyCodeButton}
                    onClick={handleCopyCode}
                    disabled={!activeReward?.couponCode}
                  >
                    <CopyIcon />
                  </button> */}
                </i>
              ) : (
                <em className="font28-m text-secondary">******</em>
              )
              }
            </div>
            {isCodeUnlocked ? (
              <ButtonItem
                title="Copy Code"
                variante="secondary"
                size="small"
                rightIcon={<CopyIcon />}
                onClick={handleCopyCode}
                disabled={!activeReward?.couponCode}
                className="w-auto"
              />
            ) : (
              <ButtonItem
                title="Unlock Code"
                variante="secondary"
                size="small"
                onClick={handleUnlockCode}
                disabled={
                  isCodeUnlocked ||
                  String(redeemingRewardId || "") === String(activeReward?.id || "")
                }
                className="w-auto"
              />
            )}
          </div>
        </div>
        <div className={modalStyles.modalFooter}>
          <ButtonItem
            title="Visit Site"
            variante="ghost"
            size="medium"
            rightIcon={<ArrowRight />}
            onClick={handleVisitNow}
            className="w-100"
          />
        </div>
      </ContentModal>
    </>
  );
};

export default RewardsContainer;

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
