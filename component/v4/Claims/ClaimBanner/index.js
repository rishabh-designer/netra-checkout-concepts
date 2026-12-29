import React from "react";
import Image from "next/image";
import Link from "next/link";
import PageButton from "@/component/v4/Button";

import style from "./style.module.css";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

export default function ClaimBanner({ onFileClaim }) {
  return (
    <section className={style.hero}>
      {/* ── Background gradient + noise ── */}
      <Image
        src="/images/v4/common/header-gradient.webp"
        alt=""
        aria-hidden="true"
        width={1440}
        height={258}
        priority
        style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "auto", zIndex: -1, pointerEvents: "none" }}
      />

      <div className={style.inner}>
        {/* ── Left column ── */}
        <div className={style.leftCol}>
          <nav className={style.breadcrumb} aria-label="Breadcrumb">
            <Link href="/" className={style.breadcrumbLink}>HOME</Link>
            <span className={style.breadcrumbSep}>/</span>
            <span className={style.breadcrumbCurrent}>CLAIMS</span>
          </nav>

          <div className={style.headingBlock}>
            <h1 className={`is-serif is-serif-64 ${style.heading}`}>
              Claim what&rsquo;s yours<br />
              <em className={`is-serif-i ${style.headingItalic}`}>with BimaKavach</em>
            </h1>
            <p className={style.body}>
              Claiming Business insurance has never been easier! BimaKavach has made
              claims a simple and transparent process so that you can sit back
              and relax - while we take care of the rest!
            </p>
          </div>

          <div className={style.ctaRow}>
            <PageButton
              label="Intimate Claim"
              onClick={onFileClaim}
            />
          </div>
        </div>

        {/* ── Right column (image card) ── */}
        <div className={style.rightCol}>
          <div className={style.imageCard}>
            <Image
              src={`https://${NEXT_IMAGE_BASE_URL}/2026/claim/claim-1st.fold.webp`}
              alt="BimaKavach Claims"
              fill
              priority
              fetchPriority="high"
              sizes="(max-width: 991px) 100vw, 704px"
              className={style.heroImg}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
