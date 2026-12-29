import React from "react";
import Link from "next/link";
import Image from "next/image";
import ArrowRight from "@/component/v3/Icons/ArrowRight";
import { trackProductSelected } from "@/utils/analytics/mixpanel";
import style from "./style.module.css";

export default function HeaderProductCard({
  icon,
  title,
  link,
  onClick,
  isSmall = false,
  isMobile = false,
  analyticsProduct,
  selectionSource,
}) {
  const handleClick = (event) => {
    if (analyticsProduct) {
      trackProductSelected(analyticsProduct, selectionSource);
    }

    if (onClick) {
      onClick(event);
    }
  };

  const Content = () => (
    <>
      <i>
        <Image
          src={icon}
          width={isSmall ? 40 : 60}
          height={isSmall ? 40 : 60}
          alt={title}
          loading="lazy"
        />
      </i>
      <h4>
        {title}
        <i>
          <ArrowRight />
        </i>
      </h4>
    </>
  );

  return (
    <div className={`${style.proListCard} ${isSmall && style.small} ${isMobile && style.mobile}`}>
      {link ? (
        <Link href={link} prefetch={false} onClick={handleClick}>
          <Content />
        </Link>
      ) : (
        <button onClick={handleClick} type="button">
          <Content />
        </button>
      )}
    </div>
  );
}
