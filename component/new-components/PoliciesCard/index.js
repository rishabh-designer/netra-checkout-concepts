import React, { useContext, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/router";
import dayjs from "dayjs";
import styles from "./PoliciesCard.module.css";
import StateContext from "@/StateContext";
import DashboardContext from "@/ContextAPI/DashboardContext";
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

const POLICY_ISSUANCE_TOOLTIP =
  "Your policy is being issued. We will share the policy copy once it’s ready.";

const PoliciesCard = () => {
  const router = useRouter();
  const { currentClient, currentCompanyPermission, businessSelectValue } =
    useContext(StateContext);
  const { userPolicyList, fetchUserPolicy } = useContext(DashboardContext);

  useEffect(() => {
    if (currentClient?.id && userPolicyList.length === 0) {
      fetchUserPolicy(currentClient.id, businessSelectValue?.value);
    }
  }, [
    currentClient?.id,
    businessSelectValue?.value,
    userPolicyList,
    fetchUserPolicy,
  ]);

  const handlePolicyClick = (policy) => {
    if (!policy?.id) return;
    router.push(`/dashboard/policy-details?policyId=${policy.id}`);
  };

  const getPolicyImageSrc = (policy) => {
    const image = policy?.product_data?.image;
    if (typeof image === "string") {
      const trimmedImage = image.trim();
      return trimmedImage || null;
    }
    if (image && typeof image === "object") {
      return image;
    }
    return null;
  };

  const getPolicyName = (policy) => {
    return policy?.product_data?.name || "Policy";
  };

  const getPolicyPlaceholderText = (policy) => {
    return getPolicyName(policy).charAt(0).toUpperCase() || "P";
  };

  const getPolicyStatus = (policy) => {
    const isCancelled = Boolean(policy?.cancelled_at || policy?.cancelledAt);
    if (isCancelled) {
      return { label: "Cancelled", className: styles.statusInactive };
    }

    const now = dayjs();
    const startDate = policy?.policyStartDate
      ? dayjs(policy.policyStartDate)
      : null;
    const endDate = getEffectivePolicyEndDate(policy);

    if (endDate && endDate.isValid() && endDate.isBefore(now, "day")) {
      return { label: "Expired", className: styles.statusInactive };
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
        return { label: "Expiring Soon", className: styles.statusExpiring };
      }
    }

    if (!policy?.policyCopy) {
      return {
        label: "Active",
        className: styles.statusActive,
        showInfoIcon: true,
      };
    }

    if (withinDateRange) {
      return { label: "Active", className: styles.statusActive };
    }

    return {
      label: "Active",
      className: styles.statusActive,
      showInfoIcon: true,
    };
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

  const filteredPolicies =
    businessSelectValue?.value && String(businessSelectValue.value) !== "0"
      ? (userPolicyList || []).filter((policy) => {
          const companyId =
            policy?.companyDetails?.company_id ??
            policy?.companyDetails?.companyId ??
            policy?.companyDetails?.id ??
            policy?.company_id ??
            policy?.companyId;
          return String(companyId ?? "") === String(businessSelectValue.value);
        })
      : userPolicyList || [];

  const activePolicies = filteredPolicies.filter(
    (policy) => getPolicyStatus(policy).label === "Active",
  );

  return (
    <div className={styles.activePolicyCard}>
      <div className={styles.activePolicyCardHdr}>
        <h3 className="font18-m">Your active policies, with live status</h3>
        {/* <button className="font12-b text-blue" type="button">
          SHOW ALL
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M4.125 2.25L7.875 6L4.125 9.75" stroke="#1869F4" stroke-width="1.23539" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button> */}
      </div>
      <div className={styles.activePolicyList}>
        {activePolicies.length > 0
          ? activePolicies.map((policy) => (
            <div
              key={policy.id}
              className={styles.activePolicyItem}
              onClick={() => handlePolicyClick(policy)}
            >
              <div className={styles.activePolicyHdr}>
                <div className={styles.activePolicyTtl}>
                  {getPolicyImageSrc(policy) ? (
                    <i className={styles.activePolicyIcon}>
                      <Image
                        src={getPolicyImageSrc(policy)}
                        alt={getPolicyName(policy)}
                        width={44}
                        height={44}
                      />
                    </i>
                  ) : (
                    <i
                      className={`${styles.activePolicyIcon} ${styles.activePolicyPlaceholder}`}
                    >
                      <span className="font14-b">
                        {getPolicyPlaceholderText(policy)}
                      </span>
                    </i>
                  )}
                  <div className={`font14-m text-secondaryLight ${styles.activePolicyNumber}`}>{policy.internalPolicyNumber}</div>
                  <div className={`font16-m ${styles.activePolicyName}`}>{getPolicyName(policy)}</div>
                  {policy?.companyDetails?.companyName && (
                    <div className={`font14-m ${styles.activePolicyCompanyName}`}>
                      {policy.companyDetails.companyName}
                    </div>
                  )}
                </div>
                <div className={styles.activePolicyActions}>
                  {(() => {
                    const status = getPolicyStatus(policy);
                    return (
                      <div className={styles.statusMeta}>
                        <span
                          className={`font12-m ${styles.statusBadge} ${status.className}`}
                        >
                          {status.label}
                        </span>
                        {status.showInfoIcon ? (
                          <PolicyStatusInfoTooltip
                            text={POLICY_ISSUANCE_TOOLTIP}
                            className={styles.statusInfoIcon}
                            tooltipId={`policy-status-card-info-${policy?.id || "unknown"}`}
                          />
                        ) : null}
                      </div>
                    );
                  })()}
                  <div className={styles.activePolicyActionBottom}>
                    <button
                      type="button"
                      className={styles.downloadAction}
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
                      {"Download"}
                      <DownloadIcon />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
          : <div className={`font14-m text-secondaryLight ${styles.emptyState}`}>No active policies</div>}
      </div>
    </div>
  );
};

export default PoliciesCard;
