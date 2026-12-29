import React from "react";
import Image from "next/image";

import PageButton from "@/component/v4/Button";

import style from "./style.module.css";

const JOURNEY_ITEMS = [
  {
    key: "know",
    icon: "/images/v4/pages/claims/Know-your-insurance.png",
    iconWidth: 93,
    iconHeight: 93,
    title: "Know your business insurance",
    description: "Your business is aptly insured and not underinsured.",
  },
  {
    key: "act",
    icon: "/images/v4/pages/claims/Act-Promptly.png",
    iconWidth: 121,
    iconHeight: 104,
    title: "Act Promptly",
    description: "File claim intimation within 24 hours of the incident.",
  },
  {
    key: "update",
    icon: "/images/v4/pages/claims/Keep-Things-Updated.png",
    iconWidth: 100,
    iconHeight: 100,
    title: "Keep Things Updated",
    description: "Update your declarations as your business's needs change.",
  },
  {
    key: "contact",
    icon: "/images/v4/pages/claims/Contact-your-BimaManager.png",
    iconWidth: 100,
    iconHeight: 100,
    title: "Contact your Bima Manager",
    description: "Review your policy to ensure it covers your business completely.",
  },
];

export default function ClaimToDoSection({ onFileClaim }) {

  return (
    <section className={style.section}>
      <div className={style.inner}>
        {/* ── Heading row ── */}
        <div className={style.headingWrap}>
          <h2 className={`is-serif ${style.headingText}`}>To-dos to ensure you get</h2>
          <Image
            src="/images/v4/pages/claims/bima-expert-1.png"
            alt=""
            width={305}
            height={192}
            className={style.expertImg}
          />
          <h2 className={`is-serif-i ${style.headingText} ${style.headingItalic}`}>
            best claims experience:
          </h2>
          <Image
            src="/images/v4/pages/claims/bima-expert-2.png"
            alt=""
            width={305}
            height={192}
            className={style.expertImg}
          />
        </div>

        {/* ── Journey items ── */}
        <div className={style.journeyRow}>
          {JOURNEY_ITEMS.map((item, i) => (
            <React.Fragment key={item.key}>
              <div className={style.journeyItem}>
                <div className={style.journeyHead}>
                  <Image
                    src={item.icon}
                    alt=""
                    width={item.iconWidth}
                    height={item.iconHeight}
                    className={style.journeyIcon}
                  />
                  <div className={style.journeyContent}>
                    <h3 className={style.journeyTitle}>{item.title}</h3>
                    <p className={style.journeyDesc}>{item.description}</p>
                  </div>
                </div>
              </div>
            </React.Fragment>
          ))}
        </div>

        {/* ── CTA Button ── */}
        <div className={style.ctaWrap}>
          <PageButton
            label="Intimate Claim"
            onClick={onFileClaim}
          />
        </div>
      </div>
    </section>
  );
}
