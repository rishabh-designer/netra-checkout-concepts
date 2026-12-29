import { SUPPORT_PHONE_LINK } from "@/constant";
import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";

import PageButton from "@/component/v4/Button";
import ProductListModal from "@/component/v4/CommonModal/ProductListModal";
import StoryMarquee, {
  SPEED_ITEMS,
  EXPERTISE_ITEMS,
} from "@/component/v4/StoryMarquee";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import style from "./style.module.css";


const HOME_STORIES = [
  {
    id: "risk",
    img: `https://${NEXT_IMAGE_BASE_URL}/2026/home/offering/offering1.webp`,
    imgAlt: "Bima Intelligence Risk Report card",
    imgW: 608,
    imgH: 492,
    headingLine1: "Every risk,",
    headingItalic: "read instantly.",
    body: "Everything your business is exposed to, analysed before any cover is placed.",
    ctaLabel: "Schedule A Meeting",
    ctaAction: "schedule",
    indent: true,
  },
  {
    id: "gap",
    img: `https://${NEXT_IMAGE_BASE_URL}/2026/home/offering/offering2.webp`,
    imgAlt: "Gap Analysis Report card",
    imgW: 608,
    imgH: 492,
    headingLine1: "Every gap,",
    headingItalic: "caught early.",
    body: "The gaps your current cover leaves open, surfaced before they turn into a claim.",
    ctaLabel: "Talk To The Expert",
    ctaAction: "call",
  },
  {
    id: "checkout",
    img: `https://${NEXT_IMAGE_BASE_URL}/2026/home/offering/offering3.webp`,
    imgAlt: "Purchase Summary checkout card",
    imgW: 600,
    imgH: 484,
    headingLine1: "Right coverage,",
    headingItalic: "issued in minutes.",
    body: "The right cover, priced and placed with India's top insurers, in minutes.",
    ctaLabel: "Explore All Products",
    ctaAction: "products",
    indent: true,
  },
];

export default function BimakavachProcessSection() {
  const [showCalendar, setShowCalendar] = useState(false);
  const [showProducts, setShowProducts] = useState(false);

  const sectionRef = useRef(null);
  const pillRef = useRef(null);

  const handleCtaClick = (action) => {
    if (action === "schedule") setShowCalendar(true);
    if (action === "call") window.open(SUPPORT_PHONE_LINK);
    if (action === "products") setShowProducts(true);
  };

  return (
    <>
      <StoryMarquee items={SPEED_ITEMS} />
      <section ref={sectionRef} className={style.sectionOuter}>
        <div className={`fade-in ${style.sectionHeader}`}>
          <div className={style.sectionHeaderText}>
            <h2 className={`is-serif ${style.sectionHeading}`}>
              <em className={`is-serif-i ${style.headingItalic}`}>
                A new experience.
              </em>
              <br />
              Built on intelligence. Covered in minutes.
              <Image
                src={`https://${NEXT_IMAGE_BASE_URL}/2026/home/offering/kolam.line-01.webp`}
                width={120}
                height={8}
                alt=""
                aria-hidden="true"
                className={style.kolamLine1}
                loading="lazy"
              />
            </h2>
          </div>
        </div>
        {/* ---- Story rows ---- */}
        <div className={style.storyRowContainer}>
          <StoryBlock
            story={HOME_STORIES[0]}
            onCtaClick={() => handleCtaClick(HOME_STORIES[0].ctaAction)}
            kozamSide={"left"}
          />
          <StoryBlock
            story={HOME_STORIES[1]}
            onCtaClick={() => handleCtaClick(HOME_STORIES[1].ctaAction)}
            kozamSide={"right"}
          />
          <StoryBlock
            story={HOME_STORIES[2]}
            onCtaClick={() => handleCtaClick(HOME_STORIES[2].ctaAction)}
            kozamSide={"left"}
            hideKozam
          />

          <Image
            src={`https://${NEXT_IMAGE_BASE_URL}/2026/home/offering/kolam.line-02.webp`}
            width={120}
            height={100}
            alt=""
            aria-hidden="true"
            className={style.kolamLine2}
            loading="lazy"
          />
          <Image
            src={`https://${NEXT_IMAGE_BASE_URL}/2026/home/offering/kolam.line-03.png`}
            width={120}
            height={100}
            alt=""
            aria-hidden="true"
            className={style.kolamLine3}
            loading="lazy"
          />
          <Image
            src={`https://${NEXT_IMAGE_BASE_URL}/2026/home/offering/kolam.line-04.webp`}
            width={120}
            height={100}
            alt=""
            aria-hidden="true"
            className={style.kolamLine4}
            loading="lazy"
          />
        </div>
      </section>
      <StoryMarquee items={EXPERTISE_ITEMS} />

      {showCalendar && (
        <div
          className={style.calendarOverlay}
          onClick={() => setShowCalendar(false)}
        >
          <div
            className={style.calendarModal}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className={style.calendarClose}
              onClick={() => setShowCalendar(false)}
              aria-label="Close"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M12 4L4 12M4 4l8 8"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </button>
            <iframe
              src="https://calendar.google.com/calendar/appointments/schedules/AcZssZ3BaRDJqDCFezaUeAEzdN2fUqqFrIkmq42VmCLHSBHPPKXq9G1cpFnUYotz08Ve3y8wDcLEA7x7?gv=true"
              style={{ border: 0 }}
              width="100%"
              height="800"
              frameBorder="0"
              title="Schedule a Meeting"
            />
          </div>
        </div>
      )}
      <ProductListModal
        show={showProducts}
        handleClose={() => setShowProducts(false)}
      />
    </>
  );
}

function StoryBlock({ story, onCtaClick, kozamSide, hideKozam }) {
  return (
    <div
      className={`fade-in ${style.storyRow} ${story.indent ? style.storyRowIndent : ""}`}
    >
      {!hideKozam && (
        <Image
          src={`https://${NEXT_IMAGE_BASE_URL}/2026/common/kozam.webp`}
          width={754}
          height={754}
          alt=""
          aria-hidden="true"
          className={`${style.kozam} ${kozamSide === "right" ? style.kozamRight : style.kozamLeft}`}
          loading="lazy"
        />
      )}
      <div aria-hidden="true" />
      <div className={style.storyCardWrap}>
        <Image
          src={story.img}
          width={story.imgW}
          height={story.imgH}
          alt={story.imgAlt}
          className={style.storyCardImg}
          loading="lazy"
          fetchPriority="low"
        />
      </div>
      <div className={style.storyText}>
        <h3 className={`is-serif is-serif-48 ${style.storyHeading}`}>
          {story.headingLine1}&nbsp;
          <em className={`is-serif-i ${style.storyItalic}`}>
            {story.headingItalic}
          </em>
          {story.headingLine2 && <>&nbsp;{story.headingLine2}</>}
        </h3>
        <p className={style.storyBody}>{story.body}</p>
        {story.subLabel && (
          <p className={style.storySubLabel}>{story.subLabel}</p>
        )}
        <PageButton label={story.ctaLabel} onClick={onCtaClick} />
      </div>
    </div>
  );
}
