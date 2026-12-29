"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { useOnScreen } from "@netra/lib/hooks/useOnScreen";
import type { MediaContent } from "@netra/types/productPage";
import styles from "./MediaComposition.module.css";

export interface MediaCompositionProps {
  media: MediaContent;
}

/** True when the browser's data saver mode is on. */
const savingData = () => (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

/**
 * Hero artwork: a looping video under a still image. The video plays only
 * while on screen, and never with reduced motion or data saver on.
 */
export function MediaComposition({ media }: MediaCompositionProps) {
  const video = useRef<HTMLVideoElement>(null);
  const onScreen = useOnScreen(video, { initial: false });
  const reduced = useReducedMotion();

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    if (!onScreen || reduced || savingData()) return void element.pause();
    // Set muted in JS too: React may not apply the attribute, and autoplay needs muted video.
    element.muted = true;
    element.play().catch(() => {
      // Autoplay blocked (e.g. Low Power Mode): the still image is shown instead.
    });
  }, [onScreen, reduced]);

  return (
    <div className={styles.frame}>
      <div className={styles.comp}>
        <div className={styles.filter} aria-hidden />
        <video ref={video} className={styles.video} loop muted playsInline preload="none" aria-hidden>
          {media.videoSources.map((source) => (
            <source key={source.src} src={source.src} type={source.type} />
          ))}
        </video>
        <img src={media.stillSrc} alt={media.stillAlt} className={styles.still} decoding="async" />
      </div>
    </div>
  );
}
