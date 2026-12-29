import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Image from "next/image";

import { Container } from "react-bootstrap";

import Breadcrumbs from "@/component/v3/Breadcrumbs";
import PageButton from "@/component/v4/Button";

import style from './style.module.css'

export default function ErrorSection() {
  const router = useRouter();

  const [showActive, setShowActive] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowActive(true);
    }, 10);
    return () => clearTimeout(timer);
  }, []);

  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "404" }
  ];
  return (
    <>
      <section className={style.errorBlock}>
        <Image
          src="/images/v4/common/header-gradient.webp"
          width={1440}
          height={258}
          alt=""
          aria-hidden="true"
          priority
          style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "auto", zIndex: -1, pointerEvents: "none" }}
        />
        <Container>
          <div className={style.topBlock}>
            <Breadcrumbs
              breadcrumbs={breadcrumbs}
              align="center"
            />
            <p className={style.errorIntro}>
              Sorry, this page cannot be found. You can return to our homepage &amp; continue your journey.
            </p>
          </div>
          <div className={style.bottomBlock}>
            <div className={style.errorText}>
              <i className={style.back}>
                <FolderBackIcon />
              </i>
              <h1 className={`heading-i-r-font ${style.errorHeading}`}>Page Not Found</h1>
              <div className={`d-none d-md-block ${style.frontBlur} ${showActive ? style.show : ""}`}><span></span></div>
              <i className={`${style.front} ${showActive ? style.show : ""}`}>
                <FolderFrontIcon />
              </i>
              <i className={`d-md-none ${style.front} ${showActive ? style.show : ""}`}>
                <FolderFrontMblIcon />
              </i>
            </div>
            <div className={style.ctaWrap}>
              <PageButton
                label="Go Home"
                variant="secondary"
                onClick={() => router.push('/')}
              />
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}

const FolderFrontIcon = () => (
  <svg width="615" height="319" viewBox="0 0 615 319" fill="none" xmlns="http://www.w3.org/2000/svg">
    <foreignObject x="-32.7209" y="-28.8664" width="680.804" height="385.159"><div xmlns="http://www.w3.org/1999/xhtml" style={{ backdropFilter: "blur(0px)", clipPath: "url(#bgblur_0_364_8183_clip_path)", height: "100%", width: "100%" }}></div></foreignObject><g filter="url(#filter0_d_364_8183)" data-figma-bg-blur-radius="44.298">
      <path d="M577.676 16.2227H37.6896C21.7775 16.2227 9.81144 30.7302 12.8388 46.3517L60.1926 290.706C62.4991 302.608 72.9202 311.203 85.0434 311.203H541.604C554.156 311.203 564.812 302.004 566.646 289.587L602.717 45.2325C604.974 29.9463 593.128 16.2227 577.676 16.2227Z" fill="url(#paint0_linear_364_8183)" shape-rendering="crispEdges" />
      <path d="M577.676 16.2227H37.6896C21.7775 16.2227 9.81144 30.7302 12.8388 46.3517L60.1926 290.706C62.4991 302.608 72.9202 311.203 85.0434 311.203H541.604C554.156 311.203 564.812 302.004 566.646 289.587L602.717 45.2325C604.974 29.9463 593.128 16.2227 577.676 16.2227Z" stroke="#D1C6FF" stroke-width="1.58207" shape-rendering="crispEdges" />
    </g>
    <defs>
      <filter id="filter0_d_364_8183" x="-32.7209" y="-28.8664" width="680.804" height="385.159" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
        <feFlood flood-opacity="0" result="BackgroundImageFix" />
        <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
        <feOffset dy="-4" />
        <feGaussianBlur stdDeviation="5.5" />
        <feComposite in2="hardAlpha" operator="out" />
        <feColorMatrix type="matrix" values="0 0 0 0 0.254902 0 0 0 0 0 0 0 0 0 0.811765 0 0 0 0.1 0" />
        <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_364_8183" />
        <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_364_8183" result="shape" />
      </filter>
      <clipPath id="bgblur_0_364_8183_clip_path" transform="translate(32.7209 28.8664)"><path d="M577.676 16.2227H37.6896C21.7775 16.2227 9.81144 30.7302 12.8388 46.3517L60.1926 290.706C62.4991 302.608 72.9202 311.203 85.0434 311.203H541.604C554.156 311.203 564.812 302.004 566.646 289.587L602.717 45.2325C604.974 29.9463 593.128 16.2227 577.676 16.2227Z" />
      </clipPath><linearGradient id="paint0_linear_364_8183" x1="307" y1="16.2227" x2="307" y2="311.203" gradientUnits="userSpaceOnUse">
        <stop stop-color="#F4F1FF" />
        <stop offset="1" stop-color="#4100CF" stop-opacity="0.4" />
      </linearGradient>
    </defs>
  </svg>
);

const FolderFrontMblIcon = () => (
  <svg width="230" height="120" viewBox="0 0 230 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <foreignObject x="-11.4659" y="-10.346" width="253.322" height="143.315"><div xmlns="http://www.w3.org/1999/xhtml" style={{ backdropFilter: "blur(0px)", clipPath: "url(#bgblur_0_2613_8960_clip_path)", height: "100%", width: "100%" }}></div></foreignObject><g filter="url(#filter0_d_2613_8960)" data-figma-bg-blur-radius="16.483">
      <path d="M215.658 6.43137H14.7333C8.81256 6.43137 4.36009 11.8295 5.48653 17.6422L23.1066 108.565C23.9648 112.993 27.8424 116.192 32.3534 116.192H202.236C206.907 116.192 210.872 112.769 211.554 108.148L224.976 17.2257C225.816 11.5378 221.408 6.43137 215.658 6.43137Z" fill="url(#paint0_linear_2613_8960)" shape-rendering="crispEdges" />
      <path d="M215.658 6.43137H14.7333C8.81256 6.43137 4.36009 11.8295 5.48653 17.6422L23.1066 108.565C23.9648 112.993 27.8424 116.192 32.3534 116.192H202.236C206.907 116.192 210.872 112.769 211.554 108.148L224.976 17.2257C225.816 11.5378 221.408 6.43137 215.658 6.43137Z" stroke="#D1C6FF" stroke-width="0.588678" shape-rendering="crispEdges" />
    </g>
    <defs>
      <filter id="filter0_d_2613_8960" x="-11.4659" y="-10.346" width="253.322" height="143.315" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
        <feFlood flood-opacity="0" result="BackgroundImageFix" />
        <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
        <feOffset dy="-1.48837" />
        <feGaussianBlur stdDeviation="2.04651" />
        <feComposite in2="hardAlpha" operator="out" />
        <feColorMatrix type="matrix" values="0 0 0 0 0.254902 0 0 0 0 0 0 0 0 0 0.811765 0 0 0 0.1 0" />
        <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_2613_8960" />
        <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_2613_8960" result="shape" />
      </filter>
      <clipPath id="bgblur_0_2613_8960_clip_path" transform="translate(11.4659 10.346)"><path d="M215.658 6.43137H14.7333C8.81256 6.43137 4.36009 11.8295 5.48653 17.6422L23.1066 108.565C23.9648 112.993 27.8424 116.192 32.3534 116.192H202.236C206.907 116.192 210.872 112.769 211.554 108.148L224.976 17.2257C225.816 11.5378 221.408 6.43137 215.658 6.43137Z" />
      </clipPath><linearGradient id="paint0_linear_2613_8960" x1="114.942" y1="6.43137" x2="114.942" y2="116.192" gradientUnits="userSpaceOnUse">
        <stop stop-color="#F4F1FF" />
        <stop offset="1" stop-color="#4100CF" stop-opacity="0.4" />
      </linearGradient>
    </defs>
  </svg>
);

const FolderBackIcon = () => (
  <svg width="507" height="415" viewBox="0 0 507 415" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g filter="url(#filter0_i_364_8181)">
      <path d="M0.0449739 26.11C0.0449758 12.1299 11.3781 0.796875 25.3581 0.796875H156.738C162.043 0.796875 167.315 1.63059 172.361 3.26751L211.193 15.8653C216.239 17.5022 221.511 18.3359 226.816 18.3359H480.881C494.861 18.3359 506.194 29.669 506.194 43.6491L506.194 388.889C506.194 402.869 494.861 414.202 480.881 414.202H25.3581C11.378 414.202 0.0449234 402.869 0.0449253 388.889L0.0449739 26.11Z" fill="url(#paint0_linear_364_8181)" />
    </g>
    <path d="M25.3584 1.54688H156.738C161.964 1.54688 167.158 2.3679 172.129 3.98047L210.962 16.5791C216.082 18.2402 221.432 19.0859 226.815 19.0859H480.881C494.447 19.0861 505.443 30.0836 505.443 43.6494V388.889C505.443 402.454 494.447 413.452 480.881 413.452H25.3584C11.7926 413.452 0.795 402.454 0.794922 388.889V26.1104C0.794924 12.5445 11.7925 1.54688 25.3584 1.54688Z" stroke="#DFE0E2" stroke-width="1.5" />
    <defs>
      <filter id="filter0_i_364_8181" x="0.0449219" y="0.796875" width="506.148" height="417.56" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
        <feFlood flood-opacity="0" result="BackgroundImageFix" />
        <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
        <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
        <feOffset dy="4.15586" />
        <feGaussianBlur stdDeviation="14.5455" />
        <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1" />
        <feColorMatrix type="matrix" values="0 0 0 0 0.054902 0 0 0 0 0.168627 0 0 0 0 0.447059 0 0 0 0.24 0" />
        <feBlend mode="normal" in2="shape" result="effect1_innerShadow_364_8181" />
      </filter>
      <linearGradient id="paint0_linear_364_8181" x1="253.119" y1="0.79688" x2="253.119" y2="421.414" gradientUnits="userSpaceOnUse">
        <stop stop-color="#E8E2FF" />
        <stop offset="0.48" stop-color="#F4F1FF" />
        <stop offset="0.87" stop-color="#FFFFFF" />
        <stop offset="1" stop-color="#160049" />
      </linearGradient>
    </defs>
  </svg>
);