import React from "react";
import { useRouter } from "next/router";

import PageButton from "@/component/v4/Button";

import style from "./style.module.css";

/**
 * ProductAudienceCard — v4 product-page card (Figma node 4861:54224)
 *
 * Highlights a specific audience/segment ("For NBFCs & Financial Institutions")
 * with a description, a decorative product icon, and a "View Coverages" CTA.
 * Meant to be dropped into a grid/list section on a product page.
 */
export default function ProductAudienceCard({
  title,
  description,
  ctaLabel = "View Coverages",
  ctaHref,
  onCtaClick,
  icon,
  iconAlt = "",
  className = "",
}) {
  const router = useRouter();

  const handleCtaClick = () => {
    if (onCtaClick) {
      onCtaClick();
    } else if (ctaHref) {
      router.push(ctaHref);
    }
  };

  return (
    <div className={`${style.card} ${className}`}>
      <div className={style.content}>
        <h3 className={`is-serif-i is-serif-32 ${style.title}`}>{title}</h3>
        <p className={style.desc}>{description}</p>
      </div>

      {icon && (
        <div className={style.iconWrap} aria-hidden="true">
          <img src={icon} alt={iconAlt} className={style.icon} loading="lazy" />
        </div>
      )}

      <div className={style.cta}>
        <PageButton label={ctaLabel} variant="outline" onClick={handleCtaClick} />
      </div>
    </div>
  );
}
