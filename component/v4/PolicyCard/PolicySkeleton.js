import React from "react";
import Image from "next/image";

import { Skeleton } from "@mui/material";

import BadgeInstant from "@/component/v4/BadgeInstant";
import BadgePaperPolicy from "@/component/v4/BadgePaperPolicy";
import ButtonItem from "@/component/v3/Button";

import ShieldFillIcon from "@/component/v4/Icons/ShieldFillIcon";
import FolderFillIcon from "@/component/v4/Icons/FolderFillIcon";
import DisableCheckIcon from "@/component/v4/Icons/DisableCheckIcon";
import ArrowRightIcon from "@/component/v4/Icons/ArrowRightIcon";

import style from "./style.module.css";

export default function PolicySkeleton(props) {
  return (
    <div id="policy-card-skeleton" className={style.policyCard}>
      <div className={`d-none d-md-block ${style.policyFolderBg}`}>
        <FolderCardBg />
      </div>
      <div className={`d-md-none ${style.policyFolderBg}`}>
        <FolderCardMblBg />
      </div>
      <div className={`${style.policyHdr}`}>
        <div className={style.insurerLogo}>
          <i>
            <Skeleton
              width={100}
              height={32}
              variant="rounded"
              style={{ maxWidth: "100%" }}
            />
          </i>
          <Skeleton
            width={160}
            height={20}
            variant="rounded"
            style={{ maxWidth: "100%" }}
          />
        </div>
        <div className="d-none d-md-block">
          <Skeleton
            width={150}
            height={28}
            variant="rounded"
            style={{ maxWidth: "100%" }}
          />
        </div>
      </div>
      <div className={`${style.policyBody}`}>
        <div className={`${style.policyLeftInfo}`}>
          <div className="d-md-none">
            <Skeleton
              width={150}
              height={28}
              variant="rounded"
              style={{ maxWidth: "100%" }}
            />
          </div>
          <div className={style.policyList}>
            <div className="mb-2">
              <Skeleton
                width={220}
                height={20}
                variant="rounded"
                style={{ maxWidth: "100%" }}
              />
            </div>
            <div className="d-flex align-items-center gap-2">
              <Skeleton
                width={164}
                height={30}
                variant="rounded"
                style={{ maxWidth: "100%", borderRadius: "30px" }}
              />
              <Skeleton
                width={175}
                height={30}
                variant="rounded"
                style={{ maxWidth: "100%", borderRadius: "30px" }}
              />
            </div>
            <div className="d-flex align-items-center gap-2 mt-2">
              <Skeleton
                width={190}
                height={30}
                variant="rounded"
                style={{ maxWidth: "100%", borderRadius: "30px" }}
              />
            </div>
          </div>
        </div>
        <div className={`${style.policyRightInfo}`}>
          <div className={`d-md-none ${style.policyHelpText}`}>
            <Skeleton
              width={150}
              height={24}
              variant="rounded"
              style={{ maxWidth: "100%" }}
            />
          </div>
          <div className={`${style.policyActionBtn}`}>
            <Skeleton
              width={166}
              height={40}
              variant="rounded"
              style={{ maxWidth: "100%" }}
            />
          </div>
        </div>
      </div>
      <div className={`${style.policyFtr}`}>
        <div className={`${style.policyFtrActn}`}>
          <Skeleton
            width={130}
            height={30}
            variant="rounded"
            style={{ maxWidth: "100%", borderRadius: "30px" }}
          />
          <Skeleton
            width={110}
            height={24}
            variant="rounded"
            style={{ maxWidth: "100%" }}
          />
        </div>
        <div className={`d-none d-md-block ${style.policyHelpText}`}>
          <Skeleton
            width={150}
            height={24}
            variant="rounded"
            style={{ maxWidth: "100%" }}
          />
        </div>
      </div>
    </div >
  );
}

const FolderCardBg = () => (
  <svg width="724" height="199" viewBox="0 0 724 199" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g filter="url(#filter0_i_747_7260)">
      <path d="M-9.99988 0L314.379 8.23251e-05C321.085 8.40271e-05 327.749 1.05404 334.128 3.12337L367.353 13.902C373.715 15.966 380.361 17.0199 387.05 17.0253L731.5 17.3058V210.5L-9.99998 210.211L-9.99988 0Z" fill="white" />
    </g>
    <path d="M314.379 0.5C321.032 0.500034 327.645 1.5455 333.974 3.59863L367.198 14.3779C373.61 16.458 380.309 17.5199 387.05 17.5254L731 17.8047V209.999L-9.5 209.711V0.5H314.379Z" stroke="#CDD8F0" />
    <defs>
      <filter id="filter0_i_747_7260" x="-10" y="0" width="741.5" height="214.5" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
        <feFlood flood-opacity="0" result="BackgroundImageFix" />
        <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
        <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
        <feOffset dy="4" />
        <feGaussianBlur stdDeviation="12" />
        <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1" />
        <feColorMatrix type="matrix" values="0 0 0 0 0.054902 0 0 0 0 0.168627 0 0 0 0 0.447059 0 0 0 0.02 0" />
        <feBlend mode="normal" in2="shape" result="effect1_innerShadow_747_7260" />
      </filter>
    </defs>
  </svg>
);

const FolderCardMblBg = () => (
  <svg width="579" height="513" viewBox="0 0 579 513" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g filter="url(#filter0_i_313_8023)">
      <path d="M212 0H470.101C475.676 0 481.228 0.728595 486.615 2.16728L521.84 11.5752C527.227 13.0139 532.779 13.7424 538.354 13.7424H579L579 377L212 377V0Z" fill="white" />
    </g>
    <path d="M470.101 0.5C475.633 0.5 481.142 1.22295 486.486 2.65039L521.711 12.0586C527.14 13.5085 532.735 14.2422 538.354 14.2422H578.5V376.5H212.5V0.5H470.101Z" stroke="#CDD8F0" />
    <rect y="1" width="269" height="512" fill="white" />
    <rect x="269" y="180" width="309" height="333" fill="white" />
    <rect y="1" width="1" height="512" fill="#CDD8F0" />
    <rect x="578" y="14" width="1" height="499" fill="#CDD8F0" />
    <rect width="269" height="1" fill="#CDD8F0" />
    <rect y="512" width="578" height="1" fill="#CDD8F0" />
    <defs>
      <filter id="filter0_i_313_8023" x="212" y="0" width="367" height="381" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
        <feFlood flood-opacity="0" result="BackgroundImageFix" />
        <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
        <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
        <feOffset dy="4" />
        <feGaussianBlur stdDeviation="12" />
        <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1" />
        <feColorMatrix type="matrix" values="0 0 0 0 0.054902 0 0 0 0 0.168627 0 0 0 0 0.447059 0 0 0 0.02 0" />
        <feBlend mode="normal" in2="shape" result="effect1_innerShadow_313_8023" />
      </filter>
    </defs>
  </svg>
);