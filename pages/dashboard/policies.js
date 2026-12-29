import React, { useContext, useEffect } from "react";
import Head from "next/head";

import dashboardStyle from "./DashboardPage.module.css";

import DashboardHeader from "@/component/new-components/DashboardHeader";
import NavigationBar from "@/component/new-components/NavigationBar";
import PoliciesContainer from "@/component/new-components/PoliciesContainer";
import PoliciesOverview from "@/component/new-components/PoliciesOverview";
import DashboardAuthGate from "@/component/auth/DashboardAuthGate";
import DashboardPermissionGate from "@/component/auth/DashboardPermissionGate";
import { PERMISSION } from "@/utils";
import StateContext from "@/StateContext";
import { trackPolicyPageVisited } from "@/utils/analytics/mixpanel";

export default function Policies() {
  const { currentClient, currentClientId } = useContext(StateContext);

  useEffect(() => {
    const userId = currentClient?.id || currentClientId;
    if (userId) trackPolicyPageVisited({ user_id: userId });
  }, [currentClient?.id, currentClientId]);

  return (
    <DashboardAuthGate label="Checking your session...">
      <>
        <Head>
          <title>Your Policies | BimaKavach</title>
          <meta name="description" content="" />
          <meta name="robots" content="noindex" />
        </Head>
        <main className={dashboardStyle.dashboardPage}>
          <DashboardHeader />
          <NavigationBar />
          <DashboardPermissionGate
            activeMenu={PERMISSION.POLICIES_PAGE}
            readPermission={PERMISSION.READ_POLICY}
          >
            <PoliciesOverview
              title="Your Insurance Policies"
              description="View and manage all your insurance policies in one place"
              breadcrumbLabel="POLICIES"
              breadcrumbHref="/dashboard"
              actions={[
                {
                  label: "Talk to Expert",
                  modalType: "contact-support",
                  variant: 'outline'
                },
              ]}
            />
            <PoliciesContainer internalScroll />
          </DashboardPermissionGate>
        </main>
      </>
    </DashboardAuthGate>
  );
}
