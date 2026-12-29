import React, { useState } from "react";
import Image from "next/image";
import { Container } from "react-bootstrap";

import PageButton from "@/component/v4/Button";
import ProductListModal from "@/component/v4/CommonModal/ProductListModal";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import style from "./style.module.css";

const HERO_CLIENT_BASE = `https://${NEXT_IMAGE_BASE_URL}/2026/home/hero-clients`;

const MOBILE_HERO_CLIENTS = [
  {
    setA: { name: "Godrej Körber",   src: `${HERO_CLIENT_BASE}/godrej-korber.webp`,   w: 204, h: 92 },
    setB: { name: "LG",              src: `${HERO_CLIENT_BASE}/lg.webp`,              w: 204, h: 92 },
    setC: { name: "Apps For Bharat", src: `${HERO_CLIENT_BASE}/apps-for-bharat.webp`, w: 204, h: 92 },
    setD: { name: "KukuFM",          src: `${HERO_CLIENT_BASE}/kuku.webp`,            w: 204, h: 92 },
    setE: { name: "Whole Truth",     src: `${HERO_CLIENT_BASE}/whole-truth.webp`,     w: 204, h: 92 },
  },
  {
    setA: { name: "SuperYou",        src: `${HERO_CLIENT_BASE}/super-you.webp`,       w: 204, h: 92 },
    setB: { name: "Comsyn",          src: `${HERO_CLIENT_BASE}/comsyn.webp`,          w: 204, h: 92 },
    setC: { name: "Wrogn",           src: `${HERO_CLIENT_BASE}/wrogn.webp`,           w: 204, h: 92 },
    setD: { name: "JK Cement",       src: `${HERO_CLIENT_BASE}/j-k-cement.webp`,      w: 204, h: 92 },
    setE: { name: "Tally",           src: `${HERO_CLIENT_BASE}/tally.webp`,           w: 204, h: 92 },
  },
  {
    setA: { name: "FamPay",          src: `${HERO_CLIENT_BASE}/fam-pay.webp`,         w: 204, h: 92 },
    setB: { name: "Mokobara",        src: `${HERO_CLIENT_BASE}/mokobara.webp`,        w: 204, h: 92 },
    setC: { name: "Sportskeeda",     src: `${HERO_CLIENT_BASE}/sportskeeda.webp`,     w: 204, h: 92 },
    setD: { name: "Clever Tap",      src: `${HERO_CLIENT_BASE}/clever-tap.webp`,      w: 204, h: 92 },
    setE: { name: "Comet",           src: `${HERO_CLIENT_BASE}/comet.webp`,           w: 204, h: 92 },
  },
];

const HERO_CLIENTS = [
  {
    setA: { name: "Godrej Körber",   src: `${HERO_CLIENT_BASE}/godrej-korber.webp`,   w: 204, h: 92 },
    setB: { name: "SuperYou",        src: `${HERO_CLIENT_BASE}/super-you.webp`,       w: 204, h: 92 },
    setC: { name: "FamPay",          src: `${HERO_CLIENT_BASE}/fam-pay.webp`,       w: 204, h: 92 },
  },
  {
    setA: { name: "LG",              src: `${HERO_CLIENT_BASE}/lg.webp`,              w: 204, h: 92 },
    setB: { name: "Comsyn",          src: `${HERO_CLIENT_BASE}/comsyn.webp`,          w: 204, h: 92 },
    setC: { name: "Mokobara",        src: `${HERO_CLIENT_BASE}/mokobara.webp`,        w: 204, h: 92 },
  },
  {
    setA: { name: "Apps For Bharat", src: `${HERO_CLIENT_BASE}/apps-for-bharat.webp`, w: 204, h: 92 },
    setB: { name: "Wrogn",           src: `${HERO_CLIENT_BASE}/wrogn.webp`,           w: 204, h: 92 },
    setC: { name: "Sportskeeda",    src: `${HERO_CLIENT_BASE}/sportskeeda.webp`,    w: 204, h: 92 },
  },
  {
    setA: { name: "KukuFM",          src: `${HERO_CLIENT_BASE}/kuku.webp`,            w: 204, h: 92 },
    setB: { name: "JK Cement",       src: `${HERO_CLIENT_BASE}/j-k-cement.webp`,      w: 204, h: 92 },
    setC: { name: "Clever Tap",     src: `${HERO_CLIENT_BASE}/clever-tap.webp`,     w: 204, h: 92 },
  },
  {
    setA: { name: "Whole Truth",     src: `${HERO_CLIENT_BASE}/whole-truth.webp`,     w: 204, h: 92 },
    setB: { name: "Tally",           src: `${HERO_CLIENT_BASE}/tally.webp`,           w: 204, h: 92 },
    setC: { name: "Comet",           src: `${HERO_CLIENT_BASE}/comet.webp`,           w: 204, h: 92 },
  },
];

export default function HeroBannerSection() {
  const [showProductList, setShowProductList] = useState(false);

  return (
    <>
      <section className={style.hero} id="heroBanner">
        {/* ── Background layers ── */}
        <div className={style.heroBg} aria-hidden="true">
          <picture>
            <source
              media="(max-width: 767px)"
              srcSet={`https://${NEXT_IMAGE_BASE_URL}/2026/home/hero/hero-mobile.webp`}
            />
            <Image
              src={`https://${NEXT_IMAGE_BASE_URL}/2026/home/hero/hero-banner.webp`}
              fill
              alt="BimaKavach Business Insurance Platform"
              priority
              fetchPriority="high"
              className={style.heroBgImg}
            />
          </picture>
          <div className={style.headerGlow} />
          <div className={style.heroGradient} />
        </div>

        {/* ── Heading + CTA ── */}
        <Container className="containerNew">
          <div className={style.heroHead}>
            <h1 className={`is-serif is-serif-64 ${style.heroTitle} ${style.reveal}`}>
              Business Insurance For{" "}
              <em className={`is-serif-i ${style.heroEm}`}>
                India&#39;s Most Ambitious
              </em>
            </h1>
            <p className={`${style.heroSub} ${style.reveal} ${style.revealSub}`}>
              The AI platform that understands your risk, covers it in real time, and doesn't disappear when it matters.
            </p>
          </div>

          <div className={`${style.heroCta} ${style.reveal} ${style.revealCta}`}>
            <PageButton
              label="Get Insured in Minutes"
              onClick={() => setShowProductList(true)}
            />
          </div>
        </Container>

        {/* ── Bottom transparent section (overlays purple gradient) ── */}
        <div className={style.heroBottom}>
          <Container className="containerNew">
            <div className={`${style.trustedRow} ${style.reveal} ${style.revealTrusted}`}>
              <span className={`is-serif is-serif-32 ${style.trustedLabel}`}>Trusted by</span>
              <em className={`is-serif-i ${style.trustedNumber}`}>5000+</em>
              <span className={`is-serif is-serif-32 ${style.trustedLabel}`}>Businesses Across India</span>
            </div>

            <div className={`${style.clientPill} ${style.clientPillDesktop} ${style.reveal} ${style.revealClients}`}>
              {HERO_CLIENTS.map((cell, i) => (
                <React.Fragment key={i}>
                  {i > 0 && (
                  <svg xmlns="http://www.w3.org/2000/svg" width="19" height="8" viewBox="0 0 19 8" fill="none" aria-hidden="true" className={style.clientDividerSvg}>
                    <path fillRule="evenodd" clipRule="evenodd" d="M3.27128 2.87094C3.68249 2.87094 4.01585 2.53759 4.01585 2.12638C4.01585 1.71516 4.3492 1.38181 4.76041 1.38181H6.38C6.76184 1.38181 7.07138 1.07227 7.07138 0.690426C7.07138 0.308585 7.38092 -0.000957966 7.76276 -0.000957966H10.745C11.1269 -0.000957966 11.4364 0.308585 11.4364 0.690426C11.4364 1.07227 11.746 1.38181 12.1278 1.38181H14.0966C14.5078 1.38181 14.8412 1.71516 14.8412 2.12638C14.8412 2.53759 15.1745 2.87094 15.5857 2.87094H17.6214C18.111 2.87094 18.5078 3.26779 18.5078 3.75733C18.5078 4.24687 18.111 4.64372 17.6214 4.64372H15.5857C15.1745 4.64372 14.8412 4.97708 14.8412 5.38829C14.8412 5.7995 14.5078 6.13286 14.0966 6.13286H12.1278C11.746 6.13286 11.4364 6.4424 11.4364 6.82424C11.4364 7.20608 11.1269 7.51563 10.745 7.51563H7.76276C7.38092 7.51563 7.07138 7.20608 7.07138 6.82424C7.07138 6.4424 6.76184 6.13286 6.38 6.13286H4.76041C4.3492 6.13286 4.01585 5.7995 4.01585 5.38829C4.01585 4.97708 3.68249 4.64372 3.27128 4.64372H0.886389C0.39685 4.64372 0 4.24687 0 3.75733C0 3.26779 0.39685 2.87094 0.886389 2.87094H3.27128ZM7.50789 3.73988C7.50789 4.16073 7.84905 4.5019 8.2699 4.5019H10.3252C10.7461 4.5019 11.0872 4.16073 11.0872 3.73988C11.0872 3.31903 10.7461 2.97786 10.3252 2.97786H8.26991C7.84905 2.97786 7.50789 3.31903 7.50789 3.73988Z" fill="white"/>
                  </svg>
                )}
                  <div className={style.clientCell} style={{ "--i": i }}>
                    <Image
                      src={cell.setA.src}
                      width={cell.setA.w}
                      height={cell.setA.h}
                      alt={cell.setA.name}
                      loading="eager"
                      className={`${style.leadersLogo} ${style.firstItem}`}
                    />
                    <Image
                      src={cell.setB.src}
                      width={cell.setB.w}
                      height={cell.setB.h}
                      alt={cell.setB.name}
                      loading="eager"
                      className={`${style.leadersLogo} ${style.secondItem}`}
                    />
                    <Image
                      src={cell.setC.src}
                      width={cell.setC.w}
                      height={cell.setC.h}
                      alt={cell.setC.name}
                      loading="eager"
                      className={`${style.leadersLogo} ${style.thirdItem}`}
                    />
                  </div>
                </React.Fragment>
              ))}
            </div>

            {/* Mobile pill — 3 cells, 5 sets each */}
            <div className={`${style.clientPill} ${style.clientPillMobile} ${style.reveal} ${style.revealClients}`}>
              {MOBILE_HERO_CLIENTS.map((cell, i) => (
                <React.Fragment key={i}>
                  {i > 0 && (
                    <svg xmlns="http://www.w3.org/2000/svg" width="19" height="8" viewBox="0 0 19 8" fill="none" aria-hidden="true" className={style.clientDividerSvg}>
                      <path fillRule="evenodd" clipRule="evenodd" d="M3.27128 2.87094C3.68249 2.87094 4.01585 2.53759 4.01585 2.12638C4.01585 1.71516 4.3492 1.38181 4.76041 1.38181H6.38C6.76184 1.38181 7.07138 1.07227 7.07138 0.690426C7.07138 0.308585 7.38092 -0.000957966 7.76276 -0.000957966H10.745C11.1269 -0.000957966 11.4364 0.308585 11.4364 0.690426C11.4364 1.07227 11.746 1.38181 12.1278 1.38181H14.0966C14.5078 1.38181 14.8412 1.71516 14.8412 2.12638C14.8412 2.53759 15.1745 2.87094 15.5857 2.87094H17.6214C18.111 2.87094 18.5078 3.26779 18.5078 3.75733C18.5078 4.24687 18.111 4.64372 17.6214 4.64372H15.5857C15.1745 4.64372 14.8412 4.97708 14.8412 5.38829C14.8412 5.7995 14.5078 6.13286 14.0966 6.13286H12.1278C11.746 6.13286 11.4364 6.4424 11.4364 6.82424C11.4364 7.20608 11.1269 7.51563 10.745 7.51563H7.76276C7.38092 7.51563 7.07138 7.20608 7.07138 6.82424C7.07138 6.4424 6.76184 6.13286 6.38 6.13286H4.76041C4.3492 6.13286 4.01585 5.7995 4.01585 5.38829C4.01585 4.97708 3.68249 4.64372 3.27128 4.64372H0.886389C0.39685 4.64372 0 4.24687 0 3.75733C0 3.26779 0.39685 2.87094 0.886389 2.87094H3.27128ZM7.50789 3.73988C7.50789 4.16073 7.84905 4.5019 8.2699 4.5019H10.3252C10.7461 4.5019 11.0872 4.16073 11.0872 3.73988C11.0872 3.31903 10.7461 2.97786 10.3252 2.97786H8.26991C7.84905 2.97786 7.50789 3.31903 7.50789 3.73988Z" fill="white"/>
                    </svg>
                  )}
                  <div className={style.clientCell} style={{ "--i": i }}>
                    {[
                      [cell.setA, style.firstItem],
                      [cell.setB, style.secondItem],
                      [cell.setC, style.thirdItem],
                      [cell.setD, style.fourthItem],
                      [cell.setE, style.fifthItem],
                    ].map(([s, cls]) => (
                      <Image
                        key={s.name}
                        src={s.src} width={s.w} height={s.h} alt={s.name}
                        loading="eager"
                        className={`${style.leadersLogo} ${cls}`}
                      />
                    ))}
                  </div>
                </React.Fragment>
              ))}
            </div>
          </Container>
        </div>
      </section>

      <ProductListModal
        show={showProductList}
        handleClose={() => setShowProductList(false)}
      />
    </>
  );
}
