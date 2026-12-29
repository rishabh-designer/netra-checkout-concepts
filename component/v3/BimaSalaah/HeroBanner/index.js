import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import { Container } from "react-bootstrap";

import Breadcrumbs from "@/component/v3/Breadcrumbs";
import ButtonItem from "@/component/v3/Button";
import RecommendationModal from "@/component/v3/BimaSalaah/RecommendationModal";

import SparkleIcon from "@/component/v3/Icons/SparkleIcon";

import style from "./style.module.css";

export default function HeroBanner({ setIsLoadingRecommendation }) {
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "BIMA SALAAH" },
  ];
  const [showRecommendationModal, setShowRecommendationModal] = useState(false);
  const handleShowRecommendationModal = () => setShowRecommendationModal(true);
  const handleCloseRecommendationModal = () =>
    setShowRecommendationModal(false);

  return (
    <>
      <section className={style.bimaSalahBlock}>
        <div className={style.bimaSalaahFldrBg}>
          <i className="d-none d-lg-block">
            <BimaSalaahFolderBg />
          </i>
          <i className="d-lg-none">
            <BimaSalaahMblFolderBg />
          </i>
        </div>
        <Container>
          <div className={style.bimaSalaahRow}>
            <div className={style.bimaSalaahInfo}>
              <div className={style.bimaSalaaTop}>
                <Breadcrumbs
                  breadcrumbs={breadcrumbs}
                  theme="dark"
                />
                <h1 className="font56-m heading-m-font text-white">Bima <span className="heading-i-m-font">Salaah</span></h1>
                <h2 className="font40-m heading-m-font text-secondaryLight m-0">Free AI-Powered Insurance Advice</h2>
                <p className="font18-m text-white">Answer a few business questions & Bima Salaah will help you choose the correct policies.</p>
                <div className={`d-none d-lg-block ${style.bimaSalaahBtn}`}>
                  <ButtonItem
                    title="Start Now"
                    onClick={handleShowRecommendationModal}
                    className="me-md-4"
                    size="medium"
                    rightIcon={<SparkleIcon />}
                  />
                </div>
              </div>
              <p className="font14-b text-secondaryLight d-none d-lg-block">
                <span className="text-white">*</span> Bima Salaah is 100% secure. Your business details stay safe with us. Learn more in our <Link className="text-white" href="/privacy-policy">Privacy Policy</Link>.
              </p>
            </div>
            <div className={style.bimaSalaahImg}>
              <i className="d-none d-lg-block">
                <Image
                  src={`https://${NEXT_IMAGE_BASE_URL}/v4/BimaSalaah/bimaSalaahImg.webp`}
                  width={568}
                  height={676}
                  alt="Bima Salaah for Tailor Made Recommendations"
                  fetchPriority="high"
                  loading="lazy"
                />
              </i>
              <i className="d-lg-none">
                <Image
                  src={`https://${NEXT_IMAGE_BASE_URL}/v4/BimaSalaah/bimaSalaahMblImg.webp`}
                  width={311}
                  height={370}
                  alt="Bima Salaah for Tailor Made Recommendations"
                  fetchPriority="high"
                  loading="lazy"
                />
              </i>
              <div className={`d-lg-none ${style.bimaSalaahMblBtn}`}>
                <ButtonItem
                  title="Start Now"
                  onClick={handleShowRecommendationModal}
                  className="me-md-4"
                  size="medium"
                  rightIcon={<SparkleIcon />}
                />
              </div>
            </div>
            <div className={`d-lg-none ${style.bimaSalaahBtm}`}>
              <p className="font14-b text-secondaryLight m-0">
                <span className="text-white">*</span> Bima Salaah is 100% secure. Your business details stay safe with us. Learn more in our <Link className="text-white" href="/privacy-policy">Privacy Policy</Link>.
              </p>
            </div>
          </div>
        </Container>
      </section>
      <RecommendationModal
        show={showRecommendationModal}
        handleClose={handleCloseRecommendationModal}
        setIsLoadingRecommendation={setIsLoadingRecommendation}
      />
    </>
  );
}

const BimaSalaahFolderBg = () => (
  <svg width="1956" height="1304" viewBox="0 0 1956 1304" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g filter="url(#filter0_d_376_12300)">
      <path d="M18 38H668.092C680.666 38 693.161 39.9762 705.121 43.8562L825.128 82.7876C837.088 86.6676 849.584 88.6438 862.157 88.6438H1938V1304H18V38Z" fill="url(#paint0_linear_376_12300)" />
      <path d="M668.092 39C680.561 39 692.952 40.96 704.812 44.8076L824.819 83.7393C836.879 87.6515 849.479 89.6435 862.157 89.6436H1937V1303H19V39H668.092Z" stroke="#0E2B72" stroke-width="2.00043" />
    </g>
    <defs>
      <filter id="filter0_d_376_12300" x="0" y="0" width="1956" height="1304" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
        <feFlood flood-opacity="0" result="BackgroundImageFix" />
        <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
        <feOffset dy="-20" />
        <feGaussianBlur stdDeviation="9" />
        <feComposite in2="hardAlpha" operator="out" />
        <feColorMatrix type="matrix" values="0 0 0 0 0.054902 0 0 0 0 0.168627 0 0 0 0 0.447059 0 0 0 0.1 0" />
        <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_376_12300" />
        <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_376_12300" result="shape" />
      </filter>
      <linearGradient id="paint0_linear_376_12300" x1="1083.06" y1="38.0002" x2="1790.85" y2="1150.83" gradientUnits="userSpaceOnUse">
        <stop stop-color="#0E2B72" />
        <stop offset="0.264613" stop-color="#0C2566" />
        <stop offset="1" stop-color="#1C1D1F" />
      </linearGradient>
    </defs>
  </svg>
);

const BimaSalaahMblFolderBg = () => (
  <svg width="1031" height="1585" viewBox="0 0 1031 1585" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g filter="url(#filter0_d_376_12304)">
      <path d="M18 38H407.599C414.305 38 420.969 39.054 427.348 41.1233L460.47 51.8685C466.849 53.9378 473.513 54.9918 480.219 54.9918H1013V1585H18V38Z" fill="url(#paint0_linear_376_12304)" />
      <path d="M407.599 39C414.2 39 420.76 40.0373 427.039 42.0742L460.162 52.8203C466.64 54.9219 473.409 55.9922 480.22 55.9922H1012V1584H19V39H407.599Z" stroke="#0E2B72" stroke-width="2.00043" />
    </g>
    <defs>
      <filter id="filter0_d_376_12304" x="0" y="0" width="1031" height="1585" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
        <feFlood flood-opacity="0" result="BackgroundImageFix" />
        <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
        <feOffset dy="-20" />
        <feGaussianBlur stdDeviation="9" />
        <feComposite in2="hardAlpha" operator="out" />
        <feColorMatrix type="matrix" values="0 0 0 0 0.054902 0 0 0 0 0.168627 0 0 0 0 0.447059 0 0 0 0.1 0" />
        <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_376_12304" />
        <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_376_12304" result="shape" />
      </filter>
      <linearGradient id="paint0_linear_376_12304" x1="550.58" y1="38.0004" x2="1200.17" y2="375.079" gradientUnits="userSpaceOnUse">
        <stop stop-color="#0E2B72" />
        <stop offset="0.264613" stop-color="#0C2566" />
        <stop offset="1" stop-color="#1C1D1F" />
      </linearGradient>
    </defs>
  </svg>
);
