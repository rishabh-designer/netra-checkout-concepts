import React, { useContext, useState } from "react";

import DashboardSidebar from "@/component/BIDashboard/DashboardSidebar";
import DashboardHeader from "@/component/BIDashboard/DashboardHeader";
import HideArrowIcon from "@/component/BIDashboard/Icons/IconHideArrow";
import DashboardRightSidebar from "@/component/BIDashboard/DashboardRightSidebar";
import ClaimFaq from "@/component/BIDashboard/DashboardElements/ClaimFaq";
import RequestFaq from "@/component/BIDashboard/DashboardElements/RequestFaq";

import dashLayoutStyle from "@/assets/css/dashboardLayout.module.css";
import { hasPermission, PERMISSION } from "@/utils";
import StateContext from "@/StateContext";
import EmptyCard from "@/component/v3/BIDashboard/DashboardElements/EmptyCard";

export default function DashboardCard(props) {
  const { activeMenu, rightSidebar, children, readPermission } = props;
  const { currentCompanyPermission } = useContext(StateContext);

  const [isActive, setIsActive] = useState(false);

  const handleClick = (event) => {
    setIsActive((current) => !current);
  };
  return (
    <>
      <section
        className={`${dashLayoutStyle.dashboardOuter} ${
          dashLayoutStyle.dashboardOuterMedium
        } ${isActive ? dashLayoutStyle.dashboardOuterSmall : ""} ${
          rightSidebar == "true" ? dashLayoutStyle.dashboardOuterRight : ""
        }`}
      >
        <DashboardHeader click={handleClick} />
        <div className={`${dashLayoutStyle.dashSidebar}`}>
          <div
            className={`${dashLayoutStyle.sdbrClosebtn}`}
            onClick={handleClick}
          >
            <button type="button" className="btn-close text-reset"></button>
          </div>
          <DashboardSidebar
            activeMenu={activeMenu}
            currentCompanyPermission={currentCompanyPermission}
          />
        </div>
        {!(
          currentCompanyPermission?.role?.name === "poc" &&
          activeMenu === PERMISSION.ADMIN_ACCESS_PAGE
        ) &&
        hasPermission(currentCompanyPermission, activeMenu) &&
        hasPermission(currentCompanyPermission, readPermission) ? (
          <div className={`${dashLayoutStyle.dashboardMainCard}`}>
            <div className={`${dashLayoutStyle.hideSidebarBtn}`}>
              <div
                className={`${dashLayoutStyle.hideBtn}`}
                onClick={handleClick}
              >
                <span>
                  <HideArrowIcon />
                </span>
              </div>
            </div>
            <div className={`${dashLayoutStyle.dashboardBody}`}>{children}</div>
          </div>
        ) : (
          <div className={`${dashLayoutStyle.dashboardMainCard}`}>
            <div className={`${dashLayoutStyle.hideSidebarBtn}`}>
              <div
                className={`${dashLayoutStyle.hideBtn}`}
                onClick={handleClick}
              >
                <span>
                  <HideArrowIcon />
                </span>
              </div>
            </div>
            <div className={`${dashLayoutStyle.dashboardBody}`}>
              <EmptyCard />
            </div>
          </div>
        )}
        {rightSidebar === "true" ? (
          <div className={`${dashLayoutStyle.dashRghtSidebar}`}>
            <DashboardRightSidebar>
              {activeMenu === PERMISSION.CLAIM_PAGE ? <ClaimFaq /> : null}
              {activeMenu === PERMISSION.REQUEST_PAGE ? <RequestFaq /> : null}
            </DashboardRightSidebar>
          </div>
        ) : null}
      </section>
    </>
  );
}
