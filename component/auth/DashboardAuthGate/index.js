import React, { useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";

import StateContext from "@/StateContext";
import BIHdrLogo from "@/component/v3/Icons/BIHdrLogo";
import { clearTokens, readRefreshToken, readToken, userDetails } from "@/services/clientService";

import styles from "./style.module.css";

function safeNextPath(asPath) {
  if (!asPath || typeof asPath !== "string") return "";
  if (!asPath.startsWith("/dashboard")) return "";
  return asPath;
}

function getCachedCompany() {
  try {
    const companyJSON = sessionStorage.getItem("_company");
    return companyJSON ? JSON.parse(companyJSON) : {};
  } catch {
    return {};
  }
}

export default function DashboardAuthGate({ children, label = "Loading..." }) {
  const router = useRouter();
  const {
    loadingData,
    currentClientId,
    currentClient,
    setCurrentClient,
    setCurrentClientDetails,
    setCurrentClientId,
    setEmailSent,
  } = useContext(StateContext);
  const [isValidatingSession, setIsValidatingSession] = useState(false);
  const [hasStoredDashboardSession, setHasStoredDashboardSession] =
    useState(null);

  const nextPath = useMemo(() => safeNextPath(router.asPath), [router.asPath]);
  const resolvedClientId = useMemo(() => {
    if (currentClientId) return currentClientId;
    if (currentClient?.id) return currentClient.id;
    return "";
  }, [currentClient?.id, currentClientId]);

  useEffect(() => {
    setHasStoredDashboardSession(Boolean(readToken() || readRefreshToken()));
  }, [currentClient?.id, currentClientId, router.asPath]);

  useEffect(() => {
    if (loadingData) return;
    if (hasStoredDashboardSession === null) return;

    let mounted = true;

    const redirectToLogin = () => {
      router.replace({
        pathname: "/dashboard/login",
        query: nextPath ? { next: nextPath } : undefined,
      });
    };

    (async () => {
      if (!hasStoredDashboardSession) {
        clearTokens();
        setCurrentClient();
        setCurrentClientDetails({});
        setCurrentClientId("");
        redirectToLogin();
        return;
      }

      if (resolvedClientId) return;

      setIsValidatingSession(true);
      try {
        const client = await userDetails();

        if (!mounted) return;

        if (!client?.id || client?.status === 401 || client?.statusCode === 401) {
          redirectToLogin();
          return;
        }

        const mergedClient = { ...client, ...getCachedCompany() };

        sessionStorage.setItem("currentClient", JSON.stringify(mergedClient));
        setCurrentClient(mergedClient);
        setCurrentClientDetails(mergedClient);
        setCurrentClientId(client.id);
        setEmailSent(client.mobile);
      } catch {
        if (mounted) redirectToLogin();
      } finally {
        if (mounted) setIsValidatingSession(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [
    hasStoredDashboardSession,
    loadingData,
    nextPath,
    resolvedClientId,
    router,
    setCurrentClient,
    setCurrentClientDetails,
    setCurrentClientId,
    setEmailSent,
  ]);

  if (loadingData || hasStoredDashboardSession === null || isValidatingSession) {
    return (
      <div className={styles.outer}>
        <div className={styles.logoWrap}>
          <BIHdrLogo />
        </div>
        <span className={styles.spinner}></span>
        <p className={styles.label}>{label}</p>
      </div>
    );
  }

  if (!hasStoredDashboardSession || !resolvedClientId) {
    return (
      <div className={styles.outer}>
        <div className={styles.logoWrap}>
          <BIHdrLogo />
        </div>
        <span className={styles.spinner}></span>
        <p className={styles.label}>{label}</p>
      </div>
    );
  }

  return children;
}
