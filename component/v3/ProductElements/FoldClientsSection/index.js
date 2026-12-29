import React from 'react';
import Image from 'next/image';
import { Container } from 'react-bootstrap';

import style from './style.module.css';
import { NEXT_IMAGE_BASE_URL } from '@/utils';

const HERO_CLIENT_BASE = `https://${NEXT_IMAGE_BASE_URL}/2026/common/clients-colored`;

const MOBILE_CLIENTS = [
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

const CLIENTS = [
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

export default function FoldClientsSection() {
  return (
    <section className={style.section}>
      <Container className="containerNew">
        <div className={style.heading}>
          <h2 className={style.headingText}>
            <em className={style.accent}>Trusted </em>
            <span>by India&apos;s Top Businesses</span>
          </h2>
        </div>

        <div className={`${style.clientPill} ${style.clientPillDesktop}`}>
          {CLIENTS.map((cell, i) => (
            <React.Fragment key={i}>
              {i > 0 && (
                <svg xmlns="http://www.w3.org/2000/svg" width="19" height="8" viewBox="0 0 19 8" fill="none" aria-hidden="true" className={style.dividerSvg}>
                  <path fillRule="evenodd" clipRule="evenodd" d="M3.27128 2.87094C3.68249 2.87094 4.01585 2.53759 4.01585 2.12638C4.01585 1.71516 4.3492 1.38181 4.76041 1.38181H6.38C6.76184 1.38181 7.07138 1.07227 7.07138 0.690426C7.07138 0.308585 7.38092 -0.000957966 7.76276 -0.000957966H10.745C11.1269 -0.000957966 11.4364 0.308585 11.4364 0.690426C11.4364 1.07227 11.746 1.38181 12.1278 1.38181H14.0966C14.5078 1.38181 14.8412 1.71516 14.8412 2.12638C14.8412 2.53759 15.1745 2.87094 15.5857 2.87094H17.6214C18.111 2.87094 18.5078 3.26779 18.5078 3.75733C18.5078 4.24687 18.111 4.64372 17.6214 4.64372H15.5857C15.1745 4.64372 14.8412 4.97708 14.8412 5.38829C14.8412 5.7995 14.5078 6.13286 14.0966 6.13286H12.1278C11.746 6.13286 11.4364 6.4424 11.4364 6.82424C11.4364 7.20608 11.1269 7.51563 10.745 7.51563H7.76276C7.38092 7.51563 7.07138 7.20608 7.07138 6.82424C7.07138 6.4424 6.76184 6.13286 6.38 6.13286H4.76041C4.3492 6.13286 4.01585 5.7995 4.01585 5.38829C4.01585 4.97708 3.68249 4.64372 3.27128 4.64372H0.886389C0.39685 4.64372 0 4.24687 0 3.75733C0 3.26779 0.39685 2.87094 0.886389 2.87094H3.27128ZM7.50789 3.73988C7.50789 4.16073 7.84905 4.5019 8.2699 4.5019H10.3252C10.7461 4.5019 11.0872 4.16073 11.0872 3.73988C11.0872 3.31903 10.7461 2.97786 10.3252 2.97786H8.26991C7.84905 2.97786 7.50789 3.31903 7.50789 3.73988Z" fill="#FF7700"/>
                </svg>
              )}
              <div className={style.clientCell} style={{ "--i": i }}>
                <Image
                  src={cell.setA.src}
                  width={cell.setA.w}
                  height={cell.setA.h}
                  alt={cell.setA.name}
                  loading="lazy"
                  className={`${style.logo} ${style.firstItem}`}
                />
                <Image
                  src={cell.setB.src}
                  width={cell.setB.w}
                  height={cell.setB.h}
                  alt={cell.setB.name}
                  loading="lazy"
                  className={`${style.logo} ${style.secondItem}`}
                />
                <Image
                  src={cell.setC.src}
                  width={cell.setC.w}
                  height={cell.setC.h}
                  alt={cell.setC.name}
                  loading="lazy"
                  className={`${style.logo} ${style.thirdItem}`}
                />
              </div>
            </React.Fragment>
          ))}
        </div>

        {/* Mobile pill — 3 cells, 5 sets each */}
        <div className={`${style.clientPill} ${style.clientPillMobile}`}>
          {MOBILE_CLIENTS.map((cell, i) => (
            <React.Fragment key={i}>
              {i > 0 && (
                <svg xmlns="http://www.w3.org/2000/svg" width="19" height="8" viewBox="0 0 19 8" fill="none" aria-hidden="true" className={style.dividerSvg}>
                  <path fillRule="evenodd" clipRule="evenodd" d="M3.27128 2.87094C3.68249 2.87094 4.01585 2.53759 4.01585 2.12638C4.01585 1.71516 4.3492 1.38181 4.76041 1.38181H6.38C6.76184 1.38181 7.07138 1.07227 7.07138 0.690426C7.07138 0.308585 7.38092 -0.000957966 7.76276 -0.000957966H10.745C11.1269 -0.000957966 11.4364 0.308585 11.4364 0.690426C11.4364 1.07227 11.746 1.38181 12.1278 1.38181H14.0966C14.5078 1.38181 14.8412 1.71516 14.8412 2.12638C14.8412 2.53759 15.1745 2.87094 15.5857 2.87094H17.6214C18.111 2.87094 18.5078 3.26779 18.5078 3.75733C18.5078 4.24687 18.111 4.64372 17.6214 4.64372H15.5857C15.1745 4.64372 14.8412 4.97708 14.8412 5.38829C14.8412 5.7995 14.5078 6.13286 14.0966 6.13286H12.1278C11.746 6.13286 11.4364 6.4424 11.4364 6.82424C11.4364 7.20608 11.1269 7.51563 10.745 7.51563H7.76276C7.38092 7.51563 7.07138 7.20608 7.07138 6.82424C7.07138 6.4424 6.76184 6.13286 6.38 6.13286H4.76041C4.3492 6.13286 4.01585 5.7995 4.01585 5.38829C4.01585 4.97708 3.68249 4.64372 3.27128 4.64372H0.886389C0.39685 4.64372 0 4.24687 0 3.75733C0 3.26779 0.39685 2.87094 0.886389 2.87094H3.27128ZM7.50789 3.73988C7.50789 4.16073 7.84905 4.5019 8.2699 4.5019H10.3252C10.7461 4.5019 11.0872 4.16073 11.0872 3.73988C11.0872 3.31903 10.7461 2.97786 10.3252 2.97786H8.26991C7.84905 2.97786 7.50789 3.31903 7.50789 3.73988Z" fill="#FF7700"/>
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
                    loading="lazy"
                    className={`${style.logo} ${cls}`}
                  />
                ))}
              </div>
            </React.Fragment>
          ))}
        </div>
      </Container>
    </section>
  );
}
