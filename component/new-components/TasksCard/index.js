import React from "react";
import styles from "./TasksCard.module.css";
import ShieldIcon from "@/component/v4/ShieldIcon";

const formatTaskDate = (task) => {
  const value = task?.event?.dueDate || task?.event?.createdAt || task?.createdAt;
  if (!value) return "-";
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return "-";
  const now = new Date();
  const diffMs = now.getTime() - dt.getTime();
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} Days Ago`;
  const weeks = Math.floor(days / 7);
  if (weeks === 1) return "1 Week Ago";
  return `${weeks} Weeks Ago`;
};

const getTaskBadge = (task, index) => {
  const priority = String(task?.event?.priority || "").toLowerCase();
  if (priority === "high") {
    return { badge: "Pending", badgeClass: "pending" };
  }
  if (index === 0) {
    return { badge: "New", badgeClass: "new" };
  }
  return null;
};

const getTaskPolicyName = (task, policyNameById = {}) => {
  const policyId = task?.event?.policyId;
  if (policyId && policyNameById[String(policyId)]) {
    return policyNameById[String(policyId)];
  }

  const entityId = String(task?.event?.entityId || "").trim();
  const derivedPolicyId = entityId.split(":")[0];
  if (derivedPolicyId && policyNameById[String(derivedPolicyId)]) {
    return policyNameById[String(derivedPolicyId)];
  }

  return "";
};

const getTaskCompanyName = (task, companyNameById = {}) => {
  const policyId = task?.event?.policyId;
  if (policyId && companyNameById[String(policyId)]) {
    const companyName = companyNameById[String(policyId)];
    return companyName.length > 16 ? `${companyName.slice(0, 16)}...` : companyName;
  }

  const entityId = String(task?.event?.entityId || "").trim();
  const derivedPolicyId = entityId.split(":")[0];
  if (derivedPolicyId && companyNameById[String(derivedPolicyId)]) {
    const companyName = companyNameById[String(derivedPolicyId)];
    return companyName.length > 16 ? `${companyName.slice(0, 16)}...` : companyName;
  }

  return "";
};

const getTaskDateValue = (task) =>
  task?.event?.dueDate || task?.event?.createdAt || task?.createdAt || null;

const isTaskToday = (task) => {
  const value = getTaskDateValue(task);
  if (!value) return false;
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return false;
  const now = new Date();
  return (
    dt.getDate() === now.getDate() &&
    dt.getMonth() === now.getMonth() &&
    dt.getFullYear() === now.getFullYear()
  );
};

const getTaskSortTime = (task) => {
  const value = getTaskDateValue(task);
  if (!value) return Number.NEGATIVE_INFINITY;
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return Number.NEGATIVE_INFINITY;
  return dt.getTime();
};

export default function TasksCard({
  tasks = [],
  isLoading = false,
  policyNameById = {},
  companyNameById = {},
  showGuideHighlight = false,
  onDismissGuide = () => { },
}) {
  const handleTaskClick = (task) => {
    const actionUrl = task?.event?.actionUrl;
    if (actionUrl && typeof window !== "undefined") {
      window.location.href = actionUrl;
    }
  };

  const sortedTasks = [...tasks].sort((taskA, taskB) => {
    const taskAToday = isTaskToday(taskA);
    const taskBToday = isTaskToday(taskB);

    if (taskAToday !== taskBToday) {
      return taskAToday ? -1 : 1;
    }

    return getTaskSortTime(taskB) - getTaskSortTime(taskA);
  });

  return (
    <>
      {showGuideHighlight ? (
        <div className={styles.guideOverlay} onClick={onDismissGuide} />
      ) : null}
      <div className={`${styles.tasksCard} ${showGuideHighlight ? styles.tasksCardGuideActive : ""}`}>
        {showGuideHighlight ? (
          <div className={styles.guideHint}>
            <p className="font14-m mb-0">
              Not sure where to begin? Your pending tasks are a good place to start
            </p>
          </div>
        ) : null}
        <div className={styles.tasksCardHdr}>
          <h3 className="font18-m">Pending Tasks</h3>
          {/* <button className="font12-b text-blue" type="button">
            SHOW ALL
            <svg
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
            >
              <path
                d="M4.125 2.25L7.875 6L4.125 9.75"
                stroke="#1869F4"
                strokeWidth="1.23539"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button> */}
        </div>

        <div className={styles.taskListWrap}>
          <div className={styles.taskList}>
          {isLoading ? (
            <div className={`font14-m ${styles.taskDate}`}>Loading tasks...</div>
          ) : tasks.length === 0 ? (
            <div className={styles.emptyState}>
              <ShieldIcon />
              <div className={styles.emptyCopy}>
                <h4 className="font16-b text-secondary mb-0">No pending tasks</h4>
                <p className="font14-m text-secondaryLight mb-0">
                  You&apos;re all caught up for now.
                </p>
              </div>
            </div>
          ) : (
            sortedTasks.map((task, index) => {
              const badgeData = getTaskBadge(task, index);
              const policyName = getTaskPolicyName(task, policyNameById);
              const companyName = getTaskCompanyName(task, companyNameById);
              const taskDate = formatTaskDate(task);
              return (
                <div
                  key={task?.id || index}
                  className={styles.taskItem}
                  onClick={() => handleTaskClick(task)}
                >
                  <div className={styles.taskInfo}>
                    <div className={`font16-m text-secondary ${styles.taskName}`}>
                      {task?.event?.title || "Task"}
                      {policyName ? ` - ${policyName}` : ""}
                    </div>
                    <div className={`font14-m ${styles.taskMetaLine}`}>
                      <span className={styles.taskMetaText}>{taskDate}</span>
                      {companyName ? <span className={styles.taskMetaDot} /> : null}
                      {companyName ? (
                        <span className={styles.taskMetaText}>{companyName}</span>
                      ) : null}
                    </div>
                  </div>
                  <div className={styles.taskMeta}>
                    {badgeData?.badge && (
                      <span
                        className={`font12-m ${styles.taskBadge} ${styles[badgeData.badgeClass]}`}
                      >
                        <i></i>
                        {badgeData.badge}
                      </span>
                    )}
                    <span className={styles.taskActionIcon} aria-hidden="true">
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 14 14"
                        fill="none"
                      >
                        <path
                          d="M5.25 2.625L9.625 7L5.25 11.375"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  </div>
                </div>
              );
            })
          )}
          </div>
        </div>
      </div>
    </>
  );
}
