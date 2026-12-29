import React, { useCallback, useEffect, useMemo, useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { toast } from "react-toastify";

import dashboardStyle from "./DashboardPage.module.css";
import DashboardHeader from "@/component/new-components/DashboardHeader";
import NavigationBar from "@/component/new-components/NavigationBar";
import PoliciesOverview from "@/component/new-components/PoliciesOverview";
import RewardsContainer from "@/component/new-components/RewardsContainer";
import {
  getUserRewardList,
  redeemRewardById,
} from "@/services/dashboardService";

export default function Rewards() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [rawRewards, setRawRewards] = useState([]);
  const [redeemingRewardId, setRedeemingRewardId] = useState(null);

  const mapRewardStatus = useCallback((reward) => {
    if (reward?.isRedeemed) {
      return "Redeemed";
    }

    const expiredDateValue = reward?.expiredDate;
    const hasExpiredDate = Boolean(expiredDateValue);
    const isExpiredByDate =
      hasExpiredDate && new Date(expiredDateValue).getTime() < Date.now();
    const isExpiredByBackendStatus = String(reward?.status || "").toUpperCase() === "EXPIRED";

    if (isExpiredByDate || isExpiredByBackendStatus) {
      return "Expired";
    }

    return "New";
  }, []);

  const rewardsList = useMemo(() => {
    return rawRewards
      .filter((reward) => String(reward?.status || "").toUpperCase() === "ACTIVE")
      .map((reward) => {
        const rewardDetails = reward || null;
        const provider =
          reward?.provider ||
          reward?.providerDetails ||
          rewardDetails?.provider ||
          null;
        const providerName = provider?.name || reward?.providerName || "-";
        const providerImageUrl =
          provider?.providerImageUrl || reward?.providerImageUrl || reward?.icon || null;

        return {
          id: reward?.id || rewardDetails?.id,
          title: reward?.rewardName || rewardDetails?.rewardName || "-",
          subtitle: reward?.shortDescription || rewardDetails?.shortDescription || "",
          provider: providerName,
          category: providerName,
          status: mapRewardStatus(reward),
          icon: providerImageUrl,
          redeemUrl: reward?.redeemUrl || rewardDetails?.redeemUrl || "",
          rewardName: reward?.rewardName || rewardDetails?.rewardName || "-",
          couponCode: reward?.couponCode || rewardDetails?.couponCode || "",
          shortDescription: reward?.shortDescription || rewardDetails?.shortDescription || "",
          providerImageUrl: providerImageUrl || "",
          learnMore: Array.isArray(reward?.learnMore) ? reward.learnMore : [],
          learnMoreTabs: Array.isArray(reward?.learnMore)
            ? reward.learnMore.map((tab, index) => ({
                key: String(tab?.tab || `tab-${index}`).toLowerCase().replace(/\s+/g, "-"),
                label: tab?.tab || `Tab ${index + 1}`,
                points: Array.isArray(tab?.points) ? tab.points : [],
              }))
            : [],
        };
      });
  }, [mapRewardStatus, rawRewards]);

  const loadRewards = useCallback(async () => {
    setIsLoading(true);
    try {
      const rewardListData = await getUserRewardList();
      setRawRewards(Array.isArray(rewardListData) ? rewardListData : []);
    } catch (error) {
      setRawRewards([]);
      toast.error("Unable to load rewards right now.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const client = JSON.parse(sessionStorage.getItem("currentClient"));
    if (!client) {
      router.push("/dashboard/login");
      return;
    }
    loadRewards();
  }, [loadRewards, router]);

  const handleRedeemReward = useCallback(
    async (reward) => {
      if (!reward?.id || reward?.status !== "New") {
        return false;
      }
      setRedeemingRewardId(String(reward.id));
      try {
        await redeemRewardById(reward.id);
        setRawRewards((prev) =>
          (Array.isArray(prev) ? prev : []).map((item) =>
            String(item?.id) === String(reward.id)
              ? { ...item, isRedeemed: true }
              : item,
          ),
        );
        toast.success("Reward redeemed successfully.");
        return true;
      } catch (error) {
        toast.error("Unable to redeem this reward.");
        return false;
      } finally {
        setRedeemingRewardId(null);
      }
    },
    [],
  );

  const handleLearnMoreReward = useCallback(async (reward) => reward, []);

  const rewardMetrics = useMemo(() => {
    const redeemedCount = rewardsList.filter(
      (reward) => reward.status === "Redeemed",
    ).length;
    return {
      total: rewardsList.length,
      redeemed: redeemedCount,
    };
  }, [rewardsList]);

  return (
    <>
      <Head>
        <title>Rewards | BimaKavach</title>
        <meta name="description" content="" />
        <meta name="robots" content="noindex" />
      </Head>
      <main className={dashboardStyle.dashboardPage}>
        <DashboardHeader />
        <NavigationBar />
        <PoliciesOverview
          title="Explore Your Rewards"
          description="Discover rewards and redeem offers from our partner network"
          breadcrumbLabel="REWARDS"
          metrics={[
            { label: "Total Rewards Earned", value: rewardMetrics.total },
            { label: "Rewards Redeemed", value: rewardMetrics.redeemed },
          ]}
          actions={[
            {
              label: "Talk to an Expert",
              variant: "outline",
              modalType: "contact-support",
            },
          ]}
        />
        <RewardsContainer
          rewards={rewardsList}
          isLoading={isLoading}
          onRedeem={handleRedeemReward}
          onLearnMore={handleLearnMoreReward}
          redeemingRewardId={redeemingRewardId}
          internalScroll
        />
      </main>
    </>
  );
}
