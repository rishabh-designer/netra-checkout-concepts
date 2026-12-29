import React from "react";
import Link from "next/link";

import { NEXT_IMAGE_BASE_URL } from "@/utils";

import style from './style.module.css'

export default function DashboardLogin(props) {
  const { loginText, description, children } = props;

  return (
    <>
      <section className={style.authBlock}>
        {/* ── Violet ambient across the whole container (same as v4 product pages) ── */}
        <div className={style.authBg} aria-hidden="true">
          <div className={style.authGlow} />
          <div className={style.authNoise} />
        </div>
        <div className={style.authLeft}>
          <div className={style.authMedia}>
            <img
              src={`https://${NEXT_IMAGE_BASE_URL}/2026/dashboard/login.webp`}
              alt=""
              className={style.authMediaBase}
              loading="lazy"
            />
            <span className={style.authMediaFade} aria-hidden="true" />
          </div>
        </div>
        <div className={style.authRight}>
          <div className={style.authFormCol}>
            <div className={style.authFormHdr}>
              <Link href="/" className={style.authLogo} aria-label="Go to BimaKavach home">
                <img
                  src={`https://${NEXT_IMAGE_BASE_URL}/2026/dashboard/bk.dashboard.logo.webp`}
                  alt="BimaKavach"
                  width={52}
                  height={48}
                  loading="lazy"
                />
              </Link>
              <h4 className="font28-eb m-0">{loginText}</h4>
              {description && <p className="font16-m mt-3 mb-0">{description}</p>}
            </div>
            <div className={style.authDivider} aria-hidden="true">
              <span className={style.authDividerLine} />
              <img
                src="/v4/login/divider-dot.svg"
                alt=""
                width={20}
                height={8}
                className={style.authDividerDot}
              />
              <span className={style.authDividerLine} />
            </div>
            <div className={style.authFormBdy}>
              {children}
            </div>
            <div className={style.authFormFtr}>
              <p className="font12-m text-gray-light m-0">By continuing, I acknowledge the <Link href="/privacy-policy" className={style.authFtrLink}>Privacy Policy</Link> and agree to the <Link href="/terms-and-conditions" className={style.authFtrLink}>Terms of Use</Link>.</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
