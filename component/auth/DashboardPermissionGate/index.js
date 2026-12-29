import React, { useContext } from "react";

import StateContext from "@/StateContext";
import EmptyCard from "@/component/v3/BIDashboard/DashboardElements/EmptyCard";
import { hasPermission } from "@/utils";

import styles from "./style.module.css";

export default function DashboardPermissionGate({
  activeMenu,
  readPermission,
  fallbackText,
  children,
}) {
  const { currentCompanyPermission } = useContext(StateContext);

  const canAccessActiveMenu = activeMenu
    ? hasPermission(currentCompanyPermission, activeMenu)
    : true;
  const canAccessReadPermission = readPermission
    ? hasPermission(currentCompanyPermission, readPermission)
    : true;

  if (canAccessActiveMenu && canAccessReadPermission) {
    return children;
  }

  return (
    <section className={styles.outer}>
      <div className={styles.inner}>
        <EmptyCard text={fallbackText} />
      </div>
    </section>
  );
}
