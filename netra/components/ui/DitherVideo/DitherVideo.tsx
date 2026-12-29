"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@netra/lib/utils";
import { BAYER, BAYER_SIZE } from "../DitherImage/bayer";
import styles from "./DitherVideo.module.css";

export interface DitherVideoProps {
  /** The looping video. None: the poster alone, still. */
  src?: string;
  /** The still shown before the video plays (and in place of it). */
  poster: string;
  /** Rendered size in CSS px. */
  width: number;
  height: number;
  /** CSS px per dither cell. */
  pixelSize?: number;
  /** Tones per colour channel. */
  levels?: number;
  /** 100 = as is. */
  brightness?: number;
  contrast?: number;
  /** Lateral chromatic aberration, 0..1: red pushed out, blue pulled in,
   *  more towards the corners. */
  aberration?: number;
  className?: string;
}

const FRAME_MS = 1000 / 30;
const TAPS = 8;

/**
 * DitherVideo — a looping video (muted, inline) seen through Figma's Dither
 * then Lens Distortion effects: an ordered (Bayer 16×16) colour dither at
 * `pixelSize` cells and `levels` tones, then a lateral chromatic split. Runs
 * at the cell grid, scaled up crisp; paused off-screen. Reduced motion: the
 * first frame, still.
 * Usage: <DitherVideo src="/media/x.mp4" poster="/media/x.png" width={440} height={247} />
 */
export function DitherVideo({ src, poster, width, height, pixelSize = 2, levels = 5, brightness = 100, contrast = 1, aberration = 0, className }: DitherVideoProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion() ?? false;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const W = Math.max(1, Math.ceil(width / pixelSize));
    const H = Math.max(1, Math.ceil(height / pixelSize));
    canvas.width = W;
    canvas.height = H;
    // The source, sampled at the cell grid.
    const grab = document.createElement("canvas");
    grab.width = W;
    grab.height = H;
    const gctx = grab.getContext("2d", { willReadFrequently: true });
    if (!gctx) return;
    const out = ctx.createImageData(W, H);
    const dith = new Float32Array(W * H * 4);
    const L = levels - 1;
    const bright = (brightness - 100) / 200;
    const cx = W / 2;
    const cy = H / 2;
    const radius2 = cx * cx + cy * cy;
    const quant = (c: number, t: number) => Math.min(1, Math.max(0, Math.round((c + t / L) * L) / L));

    const draw = (source: CanvasImageSource) => {
      gctx.clearRect(0, 0, W, H);
      gctx.drawImage(source, 0, 0, W, H);
      const px = gctx.getImageData(0, 0, W, H).data;
      // 1. Dither: contrast and brightness, then each channel to `levels`
      // tones against the Bayer threshold.
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const i = (y * W + x) * 4;
          const a = px[i + 3] / 255;
          const t = BAYER[(y % BAYER_SIZE) * BAYER_SIZE + (x % BAYER_SIZE)];
          for (let k = 0; k < 3; k++) {
            const c = a > 0 ? px[i + k] / 255 / a : 0;
            dith[i + k] = quant(Math.min(1, Math.max(0, (c - 0.5) * contrast + 0.5 + bright)), t) * a;
          }
          dith[i + 3] = a;
        }
      }
      // 2. Lens: each channel sampled along its own radial spread (red
      // outward, blue inward), window-weighted; nothing outside the frame.
      const d = out.data;
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const o = (y * W + x) * 4;
          if (aberration <= 0) {
            for (let k = 0; k < 4; k++) d[o + k] = dith[o + k] * 255;
            continue;
          }
          const dx = x + 0.5 - cx;
          const dy = y + 0.5 - cy;
          const r2 = (dx * dx + dy * dy) / radius2;
          const curve = r2 + r2 * r2;
          let r = 0, g = 0, b = 0, al = 0, wsum = 0;
          for (let n = 0; n < TAPS; n++) {
            const fi = n / (TAPS - 1) - 0.5;
            const w = 1 - Math.abs(fi * 2);
            if (w <= 0) continue;
            wsum += w;
            // As Figma's shader: a channel's own colour (un-premultiplied),
            // read as white where it falls outside the frame or on
            // nothing; then all three at the strongest of their alphas.
            const at = (amount: number, ch: number) => {
              const f = 1 + amount * aberration * curve;
              const sx = Math.floor(cx + dx * f);
              const sy = Math.floor(cy + dy * f);
              if (sx < 0 || sy < 0 || sx >= W || sy >= H) return [1, 0] as const;
              const s = (sy * W + sx) * 4;
              const a = dith[s + 3];
              return [a > 0.01 ? dith[s + ch] / a : 1, a] as const;
            };
            const [rv, ra] = at(fi + 0.5, 0);
            const [gv, ga] = at(fi, 1);
            const [bv, ba] = at(fi - 0.5, 2);
            const alpha = Math.max(ra, ga, ba);
            r += rv * alpha * w;
            g += gv * alpha * w;
            b += bv * alpha * w;
            al += alpha * w;
          }
          const inv = wsum ? 1 / wsum : 0;
          const A = al * inv;
          // Back from premultiplied for the canvas.
          const u = A > 0 ? 255 / A : 0;
          d[o] = r * inv * u;
          d[o + 1] = g * inv * u;
          d[o + 2] = b * inv * u;
          d[o + 3] = A * 255;
        }
      }
      ctx.putImageData(out, 0, 0);
    };

    const video = videoRef.current;
    const still = new Image();
    still.src = poster;
    still.onload = () => {
      if (!video || video.readyState < 2) draw(still);
    };
    if (!src || !video) return;

    let raf = 0;
    let last = 0;
    let visible = true;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!visible || now - last < FRAME_MS || video.readyState < 2) return;
      last = now;
      draw(video);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (reduced) return;
      if (visible) void video.play().catch(() => {});
      else video.pause();
    });
    io.observe(canvas);
    if (reduced) {
      video.pause();
      const once = () => draw(video);
      video.addEventListener("loadeddata", once, { once: true });
      if (video.readyState >= 2) once();
      return () => io.disconnect();
    }
    void video.play().catch(() => {});
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      video.pause();
    };
  }, [src, poster, width, height, pixelSize, levels, brightness, contrast, aberration, reduced]);

  return (
    <>
      <canvas ref={canvasRef} className={cn(styles.canvas, className)} style={{ width, height }} aria-hidden />
      {src && <video ref={videoRef} className={styles.source} src={src} poster={poster} muted loop playsInline autoPlay={!reduced} preload="auto" aria-hidden />}
    </>
  );
}
