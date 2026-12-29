import React from "react";
import { NEXT_IMAGE_BASE_URL, PERMISSION } from "@/utils";

import SidebarLinkItem from "@/component/BIDashboard/DashboardSidebarLink";

import HomeIcon from "@/component/BIDashboard/Icons/IconHome";
import ShopIcon from "@/component/BIDashboard/Icons/IconShop";
import PolicyIcon from "@/component/BIDashboard/Icons/IconPolicy";
import ClaimIcon from "@/component/BIDashboard/Icons/IconClaim";
import RequestIcon from "@/component/BIDashboard/Icons/IconRequest";
import SupportIcon from "@/component/BIDashboard/Icons/IconSupport";
import ProfileIcon from "@/component/BIDashboard/Icons/IconProfile";
import TalkExpert from "@/component/TalkExpert";

import dashLayoutStyle from "@/assets/css/dashboardLayout.module.css";
import talkExpert from "@/component/TalkExpert/style.module.css";

export default function DashboardSidebar(props) {
  const { activeMenu, currentCompanyPermission } = props;

  return (
    <>
      {/*<div className={`mt-4 ${dashLayoutStyle.sdbrDropOuter}`}>
        <div className={`${dashLayoutStyle.sdbrDrop}`}>
          <div className={`${dashLayoutStyle.sdbrDropInput}`}>
            <input type="text" placeholder="" className={`${dashLayoutStyle.bInsurance}`} readonly="" value="Business Insurance" />
            <span><SwapIcon/></span>
          </div>
          <div className={`${dashLayoutStyle.sdbrDropInputSmall}`}><span>BI</span></div>
        </div>
      </div>*/}
      <div className={`${dashLayoutStyle.sdbrLnksList}`}>
        <SidebarLinkItem
          title="Your Quotes"
          id="YourQuotes"
          icon={<HomeIcon />}
          // hot="true"
          href="/dashboard"
          customClass={
            activeMenu === PERMISSION.QUOTE_PAGE ? dashLayoutStyle.active : null
          }
        />
        <SidebarLinkItem
          title="Policies"
          id="Policies"
          icon={<PolicyIcon />}
          href="/dashboard/policies"
          customClass={
            activeMenu === PERMISSION.POLICIES_PAGE
              ? dashLayoutStyle.active
              : null
          }
        />
        <SidebarLinkItem
          title="Claims"
          id="Claims"
          icon={<ClaimIcon />}
          href="/dashboard/claims"
          customClass={
            activeMenu === PERMISSION.CLAIM_PAGE ? dashLayoutStyle.active : null
          }
        />
        <SidebarLinkItem
          title="Requests"
          id="Requests"
          icon={<RequestIcon />}
          href="/dashboard/requests"
          customClass={
            activeMenu === PERMISSION.REQUEST_PAGE
              ? dashLayoutStyle.active
              : null
          }
        />
        <SidebarLinkItem
          title="Buy"
          id="ShopCoverages"
          icon={<ShopIcon />}
          href="/dashboard/shop-coverages"
          customClass={
            activeMenu === PERMISSION.SHOP_COVERAGE
              ? dashLayoutStyle.active
              : null
          }
        />
        <SidebarLinkItem
          title="Support"
          id="Support"
          icon={<SupportIcon />}
          href="/dashboard/support"
          customClass={
            activeMenu === PERMISSION.SUPPORT ? dashLayoutStyle.active : null
          }
        />
        {currentCompanyPermission?.role?.role?.toLowerCase() !== "poc" && (
          <SidebarLinkItem
            title="Admin Access"
            icon={<ProfileIcon />}
            href="/dashboard/admin-access"
            customClass={
              activeMenu === PERMISSION.ADMIN_ACCESS_PAGE
                ? dashLayoutStyle.active
                : null
            }
          />
        )}
      </div>
      <div className={`${dashLayoutStyle.sdbrHelpBox}`}>
        <p>Need Help?</p>
        <TalkExpert
          size={`${talkExpert.extraSmall}`}
          imgSrc={`https://${NEXT_IMAGE_BASE_URL}/shrutiImg.webp`}
          name="Shruti Vishnoi"
          designation="Insurance Expert"
        />
      </div>
    </>
  );
}
