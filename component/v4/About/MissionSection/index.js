import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";
import { NEXT_IMAGE_BASE_URL } from "@/utils";
import style from "./style.module.css";


function PillImage({ src,alt }) {
  return (
    <span className={style.pill} aria-hidden="true">
      <Image src={src} fill alt={alt} className={style.pillImg} loading="lazy" />
    </span>
  );
}

export default function AboutMissionSection() {
  const textColRef = useRef(null);
  const splitDone = useRef(false);

  useEffect(() => {
    const textCol = textColRef.current;
    if (!textCol) return;

    gsap.registerPlugin(ScrollTrigger);

    // Split each text segment into per-word spans once (pill images are
    // separate nodes, so they're left untouched).
    if (!splitDone.current) {
      const segments = textCol.querySelectorAll(
        `.${style.lead}, .${style.muted}`
      );
      segments.forEach((seg) => {
        const text = seg.textContent;
        seg.textContent = "";
        text.split(/(\s+)/).forEach((chunk) => {
          if (chunk === "") return;
          if (/^\s+$/.test(chunk)) {
            seg.appendChild(document.createTextNode(chunk));
          } else {
            const word = document.createElement("span");
            word.className = style.word;
            word.textContent = chunk;
            seg.appendChild(word);
          }
        });
      });
      splitDone.current = true;
    }

    const words = textCol.querySelectorAll(`.${style.word}`);
    if (!words.length) return;

    // Respect reduced-motion: reveal everything immediately.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(words, { color: "#1C1D1F" });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        { color: "#BEC2C6" },
        {
          color: "#1C1D1F",
          ease: "none",
          stagger: 0.4,
          scrollTrigger: {
            trigger: textCol,
            start: "top 75%",
            end: "bottom 60%",
            scrub: true,
          },
        }
      );
    }, textCol);

    return () => ctx.revert();
  }, []);

  return (
    <section className={style.section}>
      {/* Kozam — fills full section height on left side */}
      <div className={style.kozamWrap} aria-hidden="true">
        <img
          src={`https://${NEXT_IMAGE_BASE_URL}/2026/common/kozam.webp`}
          alt=""
          className={style.kozam}
          loading="lazy"
        />
      </div>

      <div className={style.inner}>
        <div className={style.leftCol} aria-hidden="true" />

        <div className={style.textCol} ref={textColRef}>
          <p className={style.body}>
            <span className={style.lead}>We started BimaKavach because Indian businesses deserve Business insurance built for how they actually work.</span>
          </p>

          <p className={style.body}>
            <span className={style.muted}>
              For too long, the cover on offer was never built around the real risks a business carries. Many only find out on the worst day, when a fire, a lawsuit, or a shipment that never lands becomes a number the business can't survive. 
            </span>
          </p>

          <p className={style.body}>
            <span className={style.muted}>
              BimaKavach is the risk intelligence layer for the world's most ambitious economy, so the right cover at the right price stops being a privilege of the largest companies and becomes the default for every business in the country.
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
