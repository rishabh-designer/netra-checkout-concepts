import React from "react";
import Head from "next/head";
import { useRouter } from "next/router";

import dashboardStyle from "./DashboardPage.module.css";
import DashboardHeader from "@/component/new-components/DashboardHeader";
import NavigationBar from "@/component/new-components/NavigationBar";
import PoliciesOverview from "@/component/new-components/PoliciesOverview";
import DocumentsCard from "@/component/new-components/DocumentsCard";
import PolicyDocumentsIcon from "./components/Icons/PolicyDocumentsIcon";
import OtherBrokerPolicyIcon from "./components/Icons/OtherBrokerPolicyIcon";
import ComplianceDocumentsIcon from "./components/Icons/ComplianceDocumentsIcon";
import ProposalDocumentsIcon from "./components/Icons/ProposalDocumentsIcon";
import QuoteDocumentsIcon from "./components/Icons/QuoteDocumentsIcon";
import ReportDocumentsIcon from "./components/Icons/ReportDocumentsIcon";

import styles from "./DocumentsPage.module.css";

export default function Documents() {
  const router = useRouter();

  const cardData = [
    {
      icon: <PolicyDocumentsIcon />,
      title: "Policy Documents (BimaKavach)",
      description:
        "Documents for policies managed by BimaKavach. Includes policy copies and related files.",
      viewMoreHref: "/dashboard/documents/policy",
    },
    {
      icon: <OtherBrokerPolicyIcon />,
      title: "Policy Documents (Other Brokers)",
      description:
        "Documents for policies issued by other brokers. Stored here for easy reference.",
      viewMoreHref: "/dashboard/documents/policy/other-brokers",
    },
    {
      icon: <ComplianceDocumentsIcon />,
      title: "Your Compliance Documents",
      description: "View and download all your compliance documents",
      viewMoreHref: "/dashboard/documents/compliance",
    },
    {
      icon: <ProposalDocumentsIcon />,
      title: "Your Proposal Documents",
      description: "Complete and track your proposal documents here",
      viewMoreHref: "/dashboard/documents/proposals",
    },
    {
      icon: <QuoteDocumentsIcon />,
      title: "Your Quote Documents",
      description: "View and download all your quote documents in one place",
      viewMoreHref: "/dashboard/documents/quotes",
    },
    {
      icon: <ReportDocumentsIcon />,
      title: "Your Report Documents",
      description: "View and download all your report documents in one place",
      viewMoreHref: "/dashboard/documents/reports",
    },
  ];

  return (
    <>
      <Head>
        <title>Documents | BimaKavach</title>
        <meta name="description" content="" />
        <meta name="robots" content="noindex" />
      </Head>
      <main className={dashboardStyle.dashboardPage}>
        <DashboardHeader />
        <NavigationBar />
        <PoliciesOverview
          title="All Your Insurance Documents"
          description="Upload, store, and access all your insurance documents in one place"
          breadcrumbLabel="DOCUMENTS"
          metrics={[]}
          actions={[
            {
              label: "Talk to an Expert",
              variant: "outline",
              modalType: "contact-support",
            },
          ]}
        />
        <section className={styles.documentsSection}>
          <div className={styles.container}>
            <div className={styles.containerCard}>
            <div className={styles.cardWrapper}>
              {cardData.map((card) => (
                <DocumentsCard
                  key={card.title}
                  icon={card.icon}
                  title={card.title}
                  description={card.description}
                  onViewMore={() =>
                    router.push({
                      pathname: card.viewMoreHref,
                      query: card.viewMoreQuery || { source: "documents" },
                    })
                  }
                />
              ))}
            </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
