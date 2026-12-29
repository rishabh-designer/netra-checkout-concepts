import React, { useRef, useEffect, useState } from "react";
import { useRouter } from "next/router";
import { useSearchParams } from "next/navigation";
import Head from "next/head";
import ProposalFormFillingCard from "@/component/ProposalFormElements/ProposalFormFillingCard";
import style from "./style.module.css";

import {
  getProposalFormPrefillSourceAnswerAPI,
  getProposalQuestionAPI,
  getPolicyDetails,
  intiateProposalForm,
} from "@/services/dashboardService";
import { PF_STATUS } from "@/utils";
import DashboardHeader from "@/component/new-components/DashboardHeader";
import NavigationBar from "@/component/new-components/NavigationBar";

export default function ProposalForm(props) {
  const [policyData, setPolicyData] = useState({});
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const searchParam = useSearchParams();
  const policyId = searchParam.get("policyId") || "";
  const productId = searchParam.get("productId") || "";
  const insurerId = searchParam.get("insurerId") || "";
  const companyName = searchParam.get("companyName") || "";
  const companyId = searchParam.get("companyId") || "";

  useEffect(() => {
    (async () => {
      if (policyId) {
        setLoading(true);
        const res = await getPolicyDetails({ policyId });
        if (res.status == 401) {
          router.push("/dashboard/login");
        } else if (res.status === 200) {
          setLoading(false);
          const data = await res.json();
          setPolicyData(data);
        }
      }
    })();
  }, [policyId]);

  const getPolicyUserId = () => {
    return (
      policyData?.userId ||
      policyData?.user?.id ||
      policyData?.client?.id ||
      null
    );
  };

  const goToOnlineProposalPage = async () => {
    try {
      const isNotStarted =
        policyData?.proposal_form_details?.status === PF_STATUS.NOT_STARTED;

      if (isNotStarted && productId && insurerId) {
        const proposalQuestionRes = await getProposalQuestionAPI({
          productId,
          insurerId,
        });

        if (proposalQuestionRes?.status === 200) {
          const proposalQuestionData = await proposalQuestionRes.json();
          const proposalFormId = proposalQuestionData?.id;

          if (proposalFormId) {
            const prefillAnswers = await getProposalFormPrefillSourceAnswerAPI({
              proposalFormId,
              userId: getPolicyUserId() || undefined,
              companyId: Number(companyId) || undefined,
            });

            if (Array.isArray(prefillAnswers)) {
              sessionStorage.setItem(
                `pf_prefill_answers_${policyId}`,
                JSON.stringify(prefillAnswers),
              );
            }
          }
        }
      }
    } catch (error) {
      console.log("[PF Prefill] Failed before initiate", error);
    }

    intiateProposalForm({
      policyId: policyId,
      isOnlineForm: true,
    }).then((res) => {
      router.push(
        `/proposal-form/online?policyId=${policyId}&productId=${productId}&insurerId=${insurerId}&companyName=${companyName}&companyId=${companyId}`,
      );
    });
  };

  const goToOfflineProposalPage = () => {
    intiateProposalForm({
      policyId: policyId,
      isOnlineForm: false,
    }).then((res) => {
      router.push(
        `/proposal-form/offline?policyId=${policyId}&productId=${productId}&insurerId=${insurerId}&companyName=${companyName}&companyId=${companyId}`,
      );
    });
  };

  return (
    <>
      <Head>
        <title>Proposal Form</title>
        <meta name="description" content="" />
        <meta name="robots" content="noindex" />
      </Head>
      <DashboardHeader />
      <NavigationBar />
      <div className={style.proposalFormHeader}>
        <h1 className={'font48-b'}>Fill your Form - get your Policy Copy</h1>
        <p>Choose the option that works best for you to fill out your proposal form.</p>
      </div>
      <div className={style.proposalCardsContainer}>
        <ProposalFormFillingCard
          goToProposalPage={goToOnlineProposalPage}
          content={{
            title: "Fill Proposal Form Online",
            // stepText: "1 / 4",
            description:
              "Kindly download, sign and upload a copy of your Proposal Form. This will help the Insurer to create and share your Policy Copy with you in 7-8 business days.",
            knowMoreLabel: "Know More",
            actionTitle: "Fill Proposal Form Online",
          }}
        />
        <ProposalFormFillingCard
          goToProposalPage={goToOfflineProposalPage}
          content={{
            title: "Fill Proposal Form Offline",
            // stepText: "4 / 4",
            description:
              "Kindly download, sign and upload a copy of your Proposal Form. This will help the Insurer to create and share your Policy Copy with you in 7-8 business days.",
            knowMoreLabel: "Know More",
            actionTitle: "Fill Proposal Form Offline",
          }}
        />
      </div>
    </>
  );
}
