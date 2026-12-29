import React, { useContext, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import dayjs from "dayjs";
import DashboardContext from "@/ContextAPI/DashboardContext";
import StateContext from "@/StateContext";
import ButtonItem from "@/component/v3/Button";
import SupportContactModal from "@/component/new-components/SupportContactModal";
import { createSupportActionEvent } from "@/services/dashboardService";
import {
  MIXPANEL_EVENTS,
  trackDashboardCta,
} from "@/utils/analytics/mixpanel";

import styles from "./PoliciesOverview.module.css";
import ArrowRightIcon from "@/component/v4/Icons/ArrowRightIcon";
import {
  getEffectivePolicyEndDate,
  isSingleTransitPolicy,
} from "@/utils";

const PoliciesOverview = ({
  icon,
  title = "Your Insurance Policies",
  description = "Welcome to your Recommendations. Bookmark any policy you like, and visit back when you are ready to get insured.",
  breadcrumbLabel = "POLICIES",
  breadcrumbHref = "/dashboard",
  backAction,
  metrics: metricsProp,
  actions = [],
}) => {
  const { userPolicyList } = useContext(DashboardContext);
  const { businessSelectValue, currentClient } = useContext(StateContext);
  const router = useRouter();
  const now = dayjs();
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);
  const [activeSupportAction, setActiveSupportAction] = useState(null);

  const policies = Array.isArray(userPolicyList) ? userPolicyList : [];

  const metricsFromPolicies = useMemo(() => {
    let activeCount = 0;
    let expiringCount = 0;

    policies.forEach((policy) => {
      const isCancelled = Boolean(policy?.cancelled_at || policy?.cancelledAt);
      if (isCancelled) {
        return;
      }

      const startDate = policy?.policyStartDate
        ? dayjs(policy.policyStartDate)
        : null;
      const endDate = getEffectivePolicyEndDate(policy);
      if (!startDate || !startDate.isValid() || !endDate || !endDate.isValid()) {
        return;
      }

      if (endDate.isBefore(now, "day")) {
        return;
      }

      const isActive =
        (now.isAfter(startDate, "day") || now.isSame(startDate, "day")) &&
        (now.isBefore(endDate, "day") || now.isSame(endDate, "day"));

      if (!isActive) {
        return;
      }

      activeCount += 1;

      if (!isSingleTransitPolicy(policy)) {
        const termDays = endDate.diff(startDate, "day");
        const cutoffDays = termDays >= 365 ? 60 : 30;
        const expireSoonStart = endDate.subtract(cutoffDays, "day");
        if (
          now.isAfter(expireSoonStart, "day") ||
          now.isSame(expireSoonStart, "day")
        ) {
          expiringCount += 1;
        }
      }
    });

    return {
      total: policies.length,
      active: activeCount,
      expiring: expiringCount,
    };
  }, [now, policies]);

  const metrics = metricsProp || [
    { label: "Total", value: metricsFromPolicies.total },
    { label: "Active", value: metricsFromPolicies.active },
    { label: "Expiring Soon", value: metricsFromPolicies.expiring },
  ];

  const activeCompanyId = useMemo(() => {
    const selectedCompanyId = Number(businessSelectValue?.value);
    if (Number.isFinite(selectedCompanyId) && selectedCompanyId > 0) {
      return selectedCompanyId;
    }

    const fallbackCompanyId = Number(
      currentClient?.companyId || currentClient?.company_id,
    );

    return Number.isFinite(fallbackCompanyId) && fallbackCompanyId > 0
      ? fallbackCompanyId
      : null;
  }, [businessSelectValue?.value, currentClient]);

  const getActionSlug = (action) =>
    String(action?.label || "support")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "") || "support";

  const logSupportHeaderAction = async ({
    actionType,
    actionSource,
    scheduledDate = null,
    scheduledTimeSlot = null,
    metaJson = null,
  }) => {
    try {
      await createSupportActionEvent({
        actionType,
        actionSource,
        page: router.pathname,
        companyId: activeCompanyId,
        scheduledDate,
        scheduledTimeSlot,
        metaJson,
      });
    } catch (error) {
      console.error("Failed to log support header action", error);
    }
  };

  const handleActionClick = async (action) => {
    const actionSlug = getActionSlug(action);
    const supportActionSource =
      action?.supportActionSource ||
      `${actionSlug}_header_cta`;

    if (
      action?.modalType === "schedule-call" ||
      action?.modalType === "contact-support"
    ) {
      if (action?.modalType === "contact-support") {
        trackDashboardCta(MIXPANEL_EVENTS.TALK_TO_EXPERT_CLICKED, {
          user_id: currentClient?.id,
          "page Url": router.asPath || router.pathname,
        });
      }
      setActiveSupportAction({
        actionLabel: action?.label || null,
        actionSourceBase: supportActionSource,
      });
      setIsSupportModalOpen(true);
      return;
    }

    action?.onClick?.();
  };

  return (
    <>
      <section className={styles.overviewBlock}>
        <div className={styles.container}>
          <div className={styles.overview}>
            <div
              className={styles.left}
              style={{ display: "flex", flexDirection: "column", gap: "12px" }}
            >
              <div className={styles.titleRow}>
                {backAction ? (
                  <button
                    type="button"
                    className={styles.backButton}
                    onClick={backAction.onClick}
                    aria-label={backAction.ariaLabel || "Go back"}
                  >
                    {backAction.icon}
                  </button>
                ) : null}
                <h1 className="font32-b text-black-regular">
                  {icon && <i className={styles.titleIcon}>{icon}</i>}
                  <span>{title}</span>
                </h1>
              </div>
              <p className="font16-m text-secondaryLight">{description}</p>
              {actions.length ? (
                <div className={styles.actions}>
                  {actions.map((action) => (
                    <ButtonItem
                      key={action.label}
                      title={action.label}
                      variante={action.variant === "outline" ? "ghost-violet" : "orange"}
                      rightIcon={action.variant === "outline" ? "" : <ArrowRightIcon />}
                      size="small"
                      onClick={() => handleActionClick(action)}
                      className={styles.actionButton}
                    />
                  ))}
                </div>
              ) : null}
            </div>
            <div className={styles.right}>
              <div className={`${styles.breadcrumb} font12-b`}>
                {breadcrumbHref ? (
                  <Link href={breadcrumbHref} className="text-gray-light">
                    HOME
                  </Link>
                ) : (
                  <span className="text-gray-light">HOME</span>
                )}{" "}
                <span className="text-gray-light">/</span>{" "}
                <span className="text-gray-dark">{breadcrumbLabel}</span>
              </div>
              {metrics?.length > 0 && (
                <div className={styles.metricsRow}>
                  <div className={styles.metrics}>
                    {metrics.map((item) => (
                      <div key={item.label} className={styles.metricCard}>
                        <span
                          className={`${styles.metricLabel} font16-m text-gray-light`}
                        >
                          {item.label}
                        </span>
                        <span
                          className={`${styles.metricValue} font28-m`}
                        >
                          {item.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <SupportContactModal
        show={isSupportModalOpen}
        handleClose={() => {
          setIsSupportModalOpen(false);
          setActiveSupportAction(null);
        }}
        onCallNow={async () => {
          trackDashboardCta(MIXPANEL_EVENTS.CONTACT_SUPPORT_OPTION, {
            user_id: currentClient?.id,
            Type: "call",
          });
          await logSupportHeaderAction({
            actionType: "call_now_clicked",
            actionSource: `${
              activeSupportAction?.actionSourceBase || "support_header_cta"
            }_call_now`,
            metaJson: {
              actionLabel: activeSupportAction?.actionLabel || null,
              breadcrumbLabel,
            },
          });
        }}
        onReserveCall={() => {
          trackDashboardCta(MIXPANEL_EVENTS.CONTACT_SUPPORT_OPTION, {
            user_id: currentClient?.id,
            Type: "Book Appointment",
          });
        }}
        onScheduleSubmit={async ({ selectedDay, selectedTime }) => {
          trackDashboardCta(MIXPANEL_EVENTS.CONTACT_SUPPORT_SUBMITTED, {
            user_id: currentClient?.id,
            details: {
              selectedDay,
              selectedTime,
              page: router.asPath || router.pathname,
              actionLabel: activeSupportAction?.actionLabel || null,
              breadcrumbLabel,
            },
          });
          await logSupportHeaderAction({
            actionType: "schedule_call_submitted",
            actionSource: `${
              activeSupportAction?.actionSourceBase || "support_header_cta"
            }_schedule_call`,
            scheduledDate: selectedDay?.date || null,
            scheduledTimeSlot: selectedTime || null,
            metaJson: {
              actionLabel: activeSupportAction?.actionLabel || null,
              breadcrumbLabel,
              selectedDayLabel: selectedDay?.day || null,
            },
          });
        }}
      />
    </>
  );
};

export default PoliciesOverview;
