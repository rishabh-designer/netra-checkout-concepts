import { NEXT_IMAGE_BASE_URL } from "@/utils";

/**
 * BimaNetra's own images live in public/bimanetra. To move them to the image
 * server, upload the folder and point BASE there.
 */
const BASE = "/bimanetra";

export function netraImage(path: string): string {
  return `${BASE}/${path}`;
}

/** An image from the site's image server. Prefer this over copying files into public/bimanetra. */
export function siteImage(path: string): string {
  return `https://${NEXT_IMAGE_BASE_URL}/${path}`;
}

/** Product icon by slug, e.g. "cyber", "cgl", "do". */
export const productMarkSrc = (slug: string): string => siteImage(`2026/home/products-cards/${slug}.webp`);

/** Not square (500×563), so show it with object-fit: contain. */
export const DO_MARK_SRC = productMarkSrc("do");

export const EXPERT_AVATARS_SRC = siteImage("v4/icons/bimakavach-expert-img.webp");

export const LOGOTYPE_SRC = "/images/v4/bk-logo.svg";
