import React, { useState } from "react";
import Head from "next/head";

import DashboardHeader from "@/component/new-components/DashboardHeader";
import NavigationBar from "@/component/new-components/NavigationBar";
import PoliciesOverview from "@/component/new-components/PoliciesOverview";
import DashboardPermissionGate from "@/component/auth/DashboardPermissionGate";
import SupportSection from "@/component/new-components/SupportSection";
import DashboardFooter from "@/component/new-components/DashboardFooter";
import { PERMISSION } from "@/utils";

import dashboardStyle from "./DashboardPage.module.css";

export default function SupportNew() {
  const [openSupportModalToken, setOpenSupportModalToken] = useState(0);

  return (
    <>
      <Head>
        <title>Support | BimaKavach</title>
        <meta name="description" content="" />
        <meta name="robots" content="noindex" />
      </Head>
      <main className={dashboardStyle.dashboardPage}>
        <DashboardHeader />
        <NavigationBar />
        <DashboardPermissionGate activeMenu={PERMISSION.SUPPORT}>
          <PoliciesOverview
            title="Need help with something?"
            description="Get quick answers and expert help, whenever you need it"
            breadcrumbLabel="SUPPORT"
            metrics={[]}
            actions={[
              {
                label: "Talk to an Expert",
                variant: "outline",
                onClick: () => setOpenSupportModalToken((prev) => prev + 1),
              },
            ]}
          />
          <SupportSection openSupportModalToken={openSupportModalToken} />
        </DashboardPermissionGate>
        <DashboardFooter />
      </main >
    </>
  );
}
