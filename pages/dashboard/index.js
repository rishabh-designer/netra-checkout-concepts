import React, { useContext, useEffect, useState } from "react";

import DashboardHeader from "@/component/new-components/DashboardHeader";
import NavigationBar from "@/component/new-components/NavigationBar";
import GreetingSection from "@/component/new-components/GreetingSection";
import DashboardGrid from "@/component/new-components/DashboardGrid";
import DashboardFooter from "@/component/new-components/DashboardFooter";
import StateContext from "@/StateContext";
import { userDetails } from "@/services/clientService";
import { NEXT_IMAGE_BASE_URL } from "@/utils";
import RecommendationModal from "@/component/v3/BimaSalaah/RecommendationModal";
import GetInRecommendationSection from "@/component/v3/BimaSalaah/GetInRecommendationSection";
import BimaNetraDashboardModal from "@/component/v4/Modal/BimaNetraDashboardModal";
import {
  trackBimaSalaahDashboardClicked,
  trackDashboardVisited,
  trackLiabilityAssessmentCtaClicked,
} from "@/utils/analytics/mixpanel";

import style from "./DashboardPage.module.css";

const DashboardPage = () => {
  const {
    currentClientDetails,
    currentClient,
    currentClientId,
    recommendationError,
    setCurrentClient,
    setCurrentClientDetails,
  } = useContext(StateContext);
  const userName = currentClientDetails?.name || currentClient?.name;
  const resolvedDashboardUserId =
    currentClientDetails?.id || currentClient?.id || currentClientId || null;
  const pendingTasksGuideStorageKey = `dashboard-pending-guide-seen:${
    resolvedDashboardUserId || "default"
  }`;
  const [showPendingTasksGuide, setShowPendingTasksGuide] = useState(false);
  const [isHydratingDashboard, setIsHydratingDashboard] = useState(false);
  const [showRecommendationModal, setShowRecommendationModal] = useState(false);
  const [isLoadingRecommendation, setIsLoadingRecommendation] = useState(false);
  const [showBimaNetraModal, setShowBimaNetraModal] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!resolvedDashboardUserId) return;
    trackDashboardVisited({ user_id: resolvedDashboardUserId });

    const hasSeenPendingTasksGuide =
      sessionStorage.getItem(pendingTasksGuideStorageKey) === "true";
    setShowPendingTasksGuide(!hasSeenPendingTasksGuide);
  }, [resolvedDashboardUserId, pendingTasksGuideStorageKey]);

  useEffect(() => {
    if (!currentClientId) return;
    if (Array.isArray(currentClient?.companies)) return;

    let mounted = true;

    (async () => {
      setIsHydratingDashboard(true);
      try {
        const client = await userDetails();
        if (!mounted || !client?.id || client?.status) return;
        setCurrentClient(client);
        setCurrentClientDetails(client);
      } finally {
        if (mounted) {
          setIsHydratingDashboard(false);
        }
      }
    })();

    return () => {
      mounted = false;
    };
  }, [
    currentClient?.companies,
    currentClientId,
    setCurrentClient,
    setCurrentClientDetails,
  ]);

  useEffect(() => {
    if (!showPendingTasksGuide) return undefined;

    const handleDismissGuide = () => {
      if (typeof window !== "undefined") {
        sessionStorage.setItem(pendingTasksGuideStorageKey, "true");
      }
      setShowPendingTasksGuide(false);
    };

    const timerId = window.setTimeout(() => {
      document.addEventListener("mousedown", handleDismissGuide, true);
      document.addEventListener("touchstart", handleDismissGuide, true);
    }, 0);

    return () => {
      window.clearTimeout(timerId);
      document.removeEventListener("mousedown", handleDismissGuide, true);
      document.removeEventListener("touchstart", handleDismissGuide, true);
    };
  }, [pendingTasksGuideStorageKey, showPendingTasksGuide]);

  const handlePendingTasksGuideClose = () => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem(pendingTasksGuideStorageKey, "true");
    }
    setShowPendingTasksGuide(false);
  };

  const handleShowRecommendationModal = () => {
    trackBimaSalaahDashboardClicked({ user_id: resolvedDashboardUserId });
    setShowRecommendationModal(true);
  };

  const handleCloseRecommendationModal = () => {
    setShowRecommendationModal(false);
  };

  const handleShowBimaNetraModal = () => {
    trackLiabilityAssessmentCtaClicked({
      "Flow Source": "Dashboard",
      "CTA Name": "Start Now",
      "User ID": resolvedDashboardUserId,
    });
    setShowBimaNetraModal(true);
  };

  const handleCloseBimaNetraModal = () => {
    setShowBimaNetraModal(false);
  };

  useEffect(() => {
    if (isLoadingRecommendation) {
      setShowRecommendationModal(false);
    }
  }, [isLoadingRecommendation]);

  if (isHydratingDashboard) {
    return (
      <main className={style.dashboardLoadingPage}>
        <div className={style.dashboardLoadingCard}>
          <div className={style.dashboardLoadingLogo}>
            <img
              src={`https://${NEXT_IMAGE_BASE_URL}/2026/dashboard/bk.dashboard.logo.webp`}
              alt="BimaKavach"
              width={52}
              height={48}
            />
          </div>
          <span className={style.dashboardLoadingSpinner}></span>
          <p className={style.dashboardLoadingText}>
            Setting up your dashboard...
          </p>
        </div>
      </main>
    );
  }

  return (
    <>
      <main className={style.dashboardPage}>
        <DashboardHeader />
        <NavigationBar />
        <GreetingSection userName={userName} />
        <DashboardGrid
          intelligenceHref="/bima-salaah"
          onIntelligenceClick={handleShowRecommendationModal}
          onBimaNetraClick={handleShowBimaNetraModal}
          showPendingTasksGuide={showPendingTasksGuide}
          onDismissPendingTasksGuide={handlePendingTasksGuideClose}
        />
        <DashboardFooter />
      </main>
      <RecommendationModal
        show={showRecommendationModal}
        handleClose={handleCloseRecommendationModal}
        setIsLoadingRecommendation={setIsLoadingRecommendation}
      />
      <BimaNetraDashboardModal
        show={showBimaNetraModal}
        handleClose={handleCloseBimaNetraModal}
      />
      {isLoadingRecommendation ? (
        <GetInRecommendationSection error={recommendationError} />
      ) : null}
    </>
  );
};

export default DashboardPage;
