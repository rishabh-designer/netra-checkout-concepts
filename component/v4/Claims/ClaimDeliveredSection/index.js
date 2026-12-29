import React, { useState } from "react";
import Image from "next/image";

import style from "./style.module.css";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

const STAGES = [
  {
    key: "intimation",
    title: "Intimation",
    items: [
      {
        title: "Intimate your claim",
        description:
          "Notify BimaKavach about your claim by contacting your Bima Relationship Manager.",
        eta: "Instant",
        variant: "primary",
      },
      {
        title: "We register your claim",
        description:
          "We log your claim details into our system and pass it on to the insurer for further processing.",
        eta: "3-5 Business Days",
        variant: "primary",
      },
    ],
  },
  {
    key: "confirmation",
    title: "Confirmation",
    items: [
      {
        title: "Documentation",
        description:
          "Collect and submit all necessary documents to support your claim.",
        eta: "3-5 Business Days",
        variant: "primary",
      },
      {
        title: "Evaluation begins",
        description:
          "Our team assesses the claim's validity & makes a good case for your claim with the insurer.",
        eta: "3-5 Business Days",
        variant: "primary",
      },
    ],
  },
  {
    key: "settlement",
    title: "Settlement",
    items: [
      {
        title: "Settlement is decided",
        description:
          "The insurer determines the settlement amount based on the evaluation.",
        eta: "3-5 Business Days",
        variant: "primary",
      },
      {
        title: "You receive the settlement",
        description: "The approved compensation is transferred to you.",
        eta: "3-5 Business Days",
        variant: "success",
      },
    ],
  },
];

const MARQUEE_ITEMS = [
  "quotes in seconds",
  "coverage in minutes",
  "quotes in seconds",
  "coverage in minutes",
  "quotes in seconds",
  "coverage in minutes",
  "quotes in seconds",
  "coverage in minutes",
  "quotes in seconds",
  "coverage in minutes",
  "quotes in seconds",
  "coverage in minutes",
];

function ChevronLeft({ disabled }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M9.5 4L5.5 8L9.5 12"
        stroke={disabled ? "rgba(169,172,177,0.6)" : "#1C1D1F"}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronRight({ disabled }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M6.5 4L10.5 8L6.5 12"
        stroke={disabled ? "rgba(169,172,177,0.6)" : "#1C1D1F"}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * The "stitch" / Subtract glyph from Figma — a notched pill (note the
 * evenodd hole cut out of the centre). Used in the chip dots, the divider
 * icon and the marquee. Colour is driven by `currentColor`.
 */
function StitchIcon({ width = 15 }) {
  return (
    <svg
      width={width}
      height={(width * 6) / 15}
      viewBox="0 0 15 6"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M2.61125 2.29245C2.93949 2.29245 3.20559 2.02636 3.20559 1.69811C3.20559 1.36987 3.47168 1.10377 3.79993 1.10377H5.09274C5.39754 1.10377 5.64462 0.856685 5.64462 0.551887C5.64462 0.247089 5.89171 0 6.19651 0H8.57707C8.88187 0 9.12896 0.247089 9.12896 0.551887C9.12896 0.856685 9.37605 1.10377 9.68085 1.10377H11.2524C11.5806 1.10377 11.8467 1.36987 11.8467 1.69811C11.8467 2.02636 12.1128 2.29245 12.4411 2.29245H14.066C14.4568 2.29245 14.7736 2.60923 14.7736 3C14.7736 3.39077 14.4568 3.70755 14.066 3.70755H12.4411C12.1128 3.70755 11.8467 3.97364 11.8467 4.30189C11.8467 4.63013 11.5806 4.89623 11.2524 4.89623H9.68085C9.37605 4.89623 9.12896 5.14331 9.12896 5.44811C9.12896 5.75291 8.88187 6 8.57707 6H6.19651C5.89171 6 5.64462 5.75291 5.64462 5.44811C5.64462 5.14331 5.39754 4.89623 5.09274 4.89623H3.79993C3.47168 4.89623 3.20559 4.63013 3.20559 4.30189C3.20559 3.97364 2.93949 3.70755 2.61125 3.70755H0.707547C0.316779 3.70755 0 3.39077 0 3C0 2.60923 0.31678 2.29245 0.707547 2.29245H2.61125ZM5.99306 2.98607C5.99306 3.32201 6.26539 3.59434 6.60133 3.59434H8.24194C8.57788 3.59434 8.85021 3.32201 8.85021 2.98607C8.85021 2.65013 8.57788 2.3778 8.24194 2.3778H6.60133C6.26539 2.3778 5.99306 2.65013 5.99306 2.98607Z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function ClaimDeliveredSection() {
  const [stageIdx, setStageIdx] = useState(2);
  const stage = STAGES[stageIdx];
  const isFirst = stageIdx === 0;
  const isLast = stageIdx === STAGES.length - 1;

  const prev = () => !isFirst && setStageIdx((i) => i - 1);
  const next = () => !isLast && setStageIdx((i) => i + 1);

  return (
    <section className={style.section}>
      {/* ── Background layers ── */}
      <div className={style.sectionBg} aria-hidden="true">
        <div className={style.peachGlow} />
      </div>

      <div className={style.inner}>
        {/* ── Left: image card ── */}
        <div className={style.imageCard}>
          <Image
            src={`https://${NEXT_IMAGE_BASE_URL}/2026/claim/claim-2nd.fold.webp`}
            alt="Claims. Delivered."
            fill
            sizes="(max-width: 991px) 100vw, 830px"
            className={style.cardImg}
          />
        </div>

        {/* ── Right: stage card ── */}
        <div className={style.stageCard}>
          {/* Header */}
          <div className={style.stageHeader}>
            <h3 className={style.stageTitle}>{stage.title}</h3>
            <div className={style.headerArrows}>
              <button
                type="button"
                className={style.arrowBtn}
                onClick={prev}
                disabled={isFirst}
                aria-label="Previous stage"
              >
                <ChevronLeft disabled={isFirst} />
              </button>
              <button
                type="button"
                className={style.arrowBtn}
                onClick={next}
                disabled={isLast}
                aria-label="Next stage"
              >
                <ChevronRight disabled={isLast} />
              </button>
            </div>
          </div>

          {/* Divider — line with centered stitch icon */}
          <div className={style.divider} aria-hidden="true">
            <span className={style.dividerLine} />
            <span className={style.dividerIcon}>
              <StitchIcon width={15} />
            </span>
            <span className={style.dividerLine} />
          </div>

          {/* Stage items */}
          <div className={style.itemsList}>
            {stage.items.map((item, i) => {
              const isSuccess = item.variant === "success";
              return (
                <div className={style.item} key={i}>
                  <div
                    className={`${style.chip} ${isSuccess ? style.chipSuccess : style.chipPrimary}`}
                  >
                    <span className={style.chipDot} aria-hidden="true">
                      <StitchIcon width={15} />
                    </span>
                    <span className={style.chipLabel}>{item.title}</span>
                  </div>
                  <div className={style.itemBody}>
                    <p className={style.itemDescription}>{item.description}</p>
                    {/* <div className={style.itemEta}>
                      <span className={style.etaLabel}>ETA:</span>
                      <span className={style.etaValue}>{item.eta}</span>
                    </div> */}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Bottom marquee strip ── */}
      <div className={style.marqueeStrip} aria-hidden="true">
        <div className={style.marqueeTrack}>
          {MARQUEE_ITEMS.map((text, i) => (
            <span key={i} className={style.marqueeItem}>
              <span className={style.marqueeDot}>
                <StitchIcon width={15} />
              </span>
              <span className={style.marqueeText}>{text}</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
