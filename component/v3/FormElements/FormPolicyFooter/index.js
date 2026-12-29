import React, { useState, useEffect } from "react";
import Image from "next/image";
import { bkInsurers } from "@/staticData/v3/insurers";
import style from "./style.module.css";

const initialRow = [0, 11, 3];
const logoSequence = [8, 10, 2, 4, 9, 5, 12, 13, 6, 15, 14, 1, 16, 7];

export default function FormPolicyFooter() {
  const [row, setRow] = useState(initialRow);
  const [transitionStatus, setTransitionStatus] = useState(
    Array(initialRow.length).fill("idle")
  );
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      const colIndex = currentIndex % row.length;
      const newLogo = logoSequence[currentIndex % logoSequence.length];

      // Step 1: Fade out
      setTransitionStatus((prev) => {
        const next = [...prev];
        next[colIndex] = "fading-out";
        return next;
      });

      // Step 2: Replace logo after fade-out
      setTimeout(() => {
        setRow((prevRow) => {
          const updated = [...prevRow];
          updated[colIndex] = newLogo;
          return updated;
        });

        // Step 3: Fade in
        setTransitionStatus((prev) => {
          const next = [...prev];
          next[colIndex] = "fading-in";
          return next;
        });

        // Step 4: Reset to idle
        setTimeout(() => {
          setTransitionStatus((prev) => {
            const next = [...prev];
            next[colIndex] = "idle";
            return next;
          });
        }, 300); // fade-in duration
      }, 300); // fade-out duration

      setCurrentIndex((prev) => prev + 1);
    }, 3000); // interval per logo

    return () => clearInterval(interval);
  }, [currentIndex, row.length]);

  return (
    <div className={style.frmPlcyFtr}>
      <p className="font12-m text-secondary">Policy Provided by</p>
      <div className={style.frmPlcyImgSldr}>
        <div className={style.insurerRow}>
          {row.map((insurerIndex, idx) => {
            const item = bkInsurers[insurerIndex];
            if (!item) return null;
            return (
              <div
                key={`${item.name}-${idx}`}
                className={`${style.insurerCol} ${
                  style[transitionStatus[idx]]
                }`}
              >
                <Image
                  className={style.insurerSldrImg}
                  src={item.img}
                  width={item.width}
                  height={item.height}
                  alt={item.alt}
                  loading="lazy"
                  fetchPriority="low"
                  quality={70}
                />
              </div>
            );
          })}
        </div>
      </div>
      <div className={style.plcyMore}>
        <i>
          <InsurerShape />
        </i>
        <span className="font12-m text-secondary">20+ More Insurers</span>
      </div>
    </div>
  );
}

const InsurerShape = () => (
  <svg
    width="192"
    height="25"
    viewBox="0 0 192 25"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M40.0752 0.25H151.925C156.778 0.25 161.491 1.87277 165.315 4.86035L190.773 24.75H1.22656L26.6846 4.86035C30.5087 1.87277 35.2224 0.25 40.0752 0.25Z"
      fill="#E3EDFE"
      stroke="#CDD8F0"
      strokeWidth="0.5"
    />
  </svg>
);
