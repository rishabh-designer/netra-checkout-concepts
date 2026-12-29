import React, { useContext, useEffect, useMemo, useState } from "react";

import TasksCard from "../TasksCard";
// import IntelligenceCard from "../IntelligenceCard";
import BimaNetraCard from "../BimaNetraCard";
import PoliciesCard from "../PoliciesCard";
import { getMyTasks } from "@/services/dashboardService";
import StateContext from "@/StateContext";
import DashboardContext from "@/ContextAPI/DashboardContext";
import { PF_STATUS } from "@/utils";

import styles from "./DashboardGrid.module.css";

const DashboardGrid = ({
  intelligenceHref = "/bima-salaah",
  onIntelligenceClick,
  onBimaNetraClick,
  showPendingTasksGuide = false,
  onDismissPendingTasksGuide = () => {},
}) => {
  const { currentClient, businessSelectValue } = useContext(StateContext);
  const { userPolicyList, fetchUserPolicy } = useContext(DashboardContext);
  const [tasks, setTasks] = useState([]);
  const [isTasksLoading, setIsTasksLoading] = useState(false);
  const fallbackTasks = useMemo(() => {
    const existingSignTaskPolicyIds = new Set(
      (tasks || [])
        .filter((task) =>
          String(task?.event?.title || "")
            .toLowerCase()
            .includes("sign"),
        )
        .map((task) => {
          const directPolicyId = task?.event?.policyId;
          if (directPolicyId) return String(directPolicyId);
          const entityId = String(task?.event?.entityId || "").trim();
          return entityId.split(":")[0] || "";
        })
        .filter(Boolean),
    );

    return (userPolicyList || [])
      .filter((policy) => {
        const proposalStatus = policy?.proposal_form_details?.status;
        const leadSchemaName = policy?.insurer_data?.leadSchemaName;
        return (
          proposalStatus === PF_STATUS.FILLED &&
          leadSchemaName === "mx_Future_Generali_India_Insurance_Quote" &&
          !existingSignTaskPolicyIds.has(String(policy?.id || ""))
        );
      })
      .map((policy) => ({
        id: `fg-sign-quote-${policy.id}`,
        createdAt:
          policy?.proposal_form_details?.updatedAt ||
          policy?.updatedAt ||
          policy?.createdAt,
        event: {
          title: "Sign Quote",
          priority: "high",
          policyId: policy?.id,
          entityId: `${policy?.id}:proposal-form`,
          actionUrl: `/dashboard/policy-details?policyId=${policy.id}`,
          createdAt:
            policy?.proposal_form_details?.updatedAt ||
            policy?.updatedAt ||
            policy?.createdAt,
        },
      }));
  }, [tasks, userPolicyList]);

  const displayTasks = useMemo(
    () => [...fallbackTasks, ...(tasks || [])],
    [fallbackTasks, tasks],
  );
  const shouldShowPendingTasksGuide =
    showPendingTasksGuide && displayTasks.length > 0;

  useEffect(() => {
    if (currentClient?.id && userPolicyList.length === 0) {
      fetchUserPolicy(currentClient.id, businessSelectValue?.value);
    }
  }, [
    businessSelectValue?.value,
    currentClient?.id,
    fetchUserPolicy,
    userPolicyList.length,
  ]);

  const policyNameById = useMemo(() => {
    const map = {};
    (userPolicyList || []).forEach((policy) => {
      const policyId = policy?.id;
      const productName =
        policy?.product_data?.name || policy?.product_data?.product?.name;
      if (policyId && productName) {
        map[String(policyId)] = productName;
      }
    });
    return map;
  }, [userPolicyList]);

  const companyNameById = useMemo(() => {
    const map = {};
    (userPolicyList || []).forEach((policy) => {
      const policyId = policy?.id;
      const companyName = policy?.companyDetails?.companyName;
      if (policyId && companyName) {
        map[String(policyId)] = companyName;
      }
    });
    return map;
  }, [userPolicyList]);

  useEffect(() => {
    let isMounted = true;

    const loadTasks = async () => {
      setIsTasksLoading(true);
      try {
        const response = await getMyTasks({ status: "pending" });
        if (!isMounted) return;
        setTasks(Array.isArray(response) ? response : []);
      } catch (_error) {
        if (!isMounted) return;
        setTasks([]);
      } finally {
        if (isMounted) {
          setIsTasksLoading(false);
        }
      }
    };

    loadTasks();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!showPendingTasksGuide || isTasksLoading) return;
    if (displayTasks.length === 0) {
      onDismissPendingTasksGuide();
    }
  }, [
    displayTasks.length,
    isTasksLoading,
    onDismissPendingTasksGuide,
    showPendingTasksGuide,
  ]);

  return (
    <section className={styles.dashboardGridBlock}>
      <div className={styles.container}>
        <div className={styles.dashboardGrid}>
          <TasksCard
            tasks={displayTasks}
            isLoading={isTasksLoading}
            policyNameById={policyNameById}
            companyNameById={companyNameById}
            showGuideHighlight={shouldShowPendingTasksGuide}
            onDismissGuide={onDismissPendingTasksGuide}
          />
          {/* <IntelligenceCard
            href={intelligenceHref}
            onClick={onIntelligenceClick}
          /> */}
          <BimaNetraCard
            onClick={onBimaNetraClick}
          />
          <PoliciesCard />
        </div>
      </div>
    </section>
  );
};

export default DashboardGrid;
