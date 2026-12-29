import React, { useContext, useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";
import StateContext from "../../../StateContext";
import { readRefreshToken, readToken } from "@/services/clientService";
import ButtonItem from "@/component/v3/Button";
import TalkExpert from "@/component/TalkExpert";

import HomeIcon from "@/component/Icons/Home";
import ArrowRight from "@/component/v3/Icons/ArrowRight";

import style from "./style.module.css";
import EmailQuoteButton from "@/component/v4/CommonButtons/EmailQuoteButton";
import CallBimaExpertButton from "@/component/v4/CommonButtons/CallBimaExpertButton";

export default function HeaderPlain(props) {
  const router = useRouter();
  const { currentClientId, userDashboardLogin } = useContext(StateContext);
  const [expanded, setExpanded] = useState(false);
  const [hasStoredDashboardSession, setHasStoredDashboardSession] =
    useState(false);

  const {
    emailQuote,
    talkExpert,
    talkExpertIcon,
    activeDashboardBtn = false,
    dashboardHref = "/dashboard",
  } = props;

  useEffect(() => {
    const timer = setTimeout(() => setExpanded(true), 300);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    setHasStoredDashboardSession(Boolean(readToken() || readRefreshToken()));
  }, [currentClientId]);

  const goToDashboardPage = () => {
    router.push(
      hasStoredDashboardSession ? dashboardHref : "/dashboard/login"
    );
  };

  return (
    <div className={style.headerOuter}>
      <div className={`${style.headerPill} ${expanded ? style.expanded : ""}`}>
        <Link
          href={
            currentClientId && userDashboardLogin
              ? "/dashboard"
              : "/"
          }
          className={style.logo}
        >
          <Image
            src="/images/v4/bk-logo.svg"
            width={200}
            height={23}
            alt="BimaKavach Logo"
          />
        </Link>

        <div className={style.spacer} />

        <div className={`d-flex align-items-center gap-2 gap-md-3`}>
          {talkExpertIcon && (
            <div className={style.hdrTlkExprt}>
              <TalkExpert />
            </div>
          )}

          {emailQuote && <EmailQuoteButton />}

          {talkExpert && <CallBimaExpertButton isMobile={true} />}

          {(userDashboardLogin || activeDashboardBtn) && (
            <>
              <ButtonItem
                title="Dashboard"
                variante="secondary"
                size="small"
                leftIcon={<HomeIcon width="14" height="15" />}
                onClick={goToDashboardPage}
                className="d-inline-flex d-lg-none"
              />
              <ButtonItem
                title="Visit Dashboard"
                variante="secondary"
                size="small"
                leftIcon={<HomeIcon width="14" height="15" />}
                onClick={goToDashboardPage}
                className="d-none d-lg-inline-flex"
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
