import { useRef } from "react";
import { Container } from "react-bootstrap";

import { getLeadCategoryPath } from "@/config/productRoutes";
import ProductAudienceCard from "@/component/v4/ProductPage/ProductAudienceCard";

import style from "./style.module.css";

const getAudienceTitle = (category) => {
  const label = category?.productMeta?.breadcrumbName?.trim() || category?.name?.trim();
  if (!label) return "";
  if (category.isParentProduct) return label;
  if (/^for\s/i.test(label)) return label;

  const audienceSeparator = label.toLowerCase().lastIndexOf(" for ");
  if (audienceSeparator >= 0) {
    return `For ${label.slice(audienceSeparator + 5)}`;
  }

  return `For ${label}`;
};

export default function ProductAudienceSection({
  productName,
  productShortName,
  categories = [],
  productIcon,
}) {
  const railRef = useRef(null);
  const publishedCategories = categories
    .map((category) => ({
      ...category,
      href:
        category.href ||
        getLeadCategoryPath(productShortName, category.shortName),
    }))
    .filter(
      (category) =>
        category.id &&
        category.href &&
        (category.isParentProduct || category.enabled === true)
    );

  if (publishedCategories.length === 0) return null;

  const scrollCards = (direction) => {
    const rail = railRef.current;
    const firstCard = rail?.firstElementChild;
    if (!rail || !firstCard) return;

    const gap = Number.parseFloat(window.getComputedStyle(rail).columnGap) || 0;
    rail.scrollBy({
      left: direction * (firstCard.getBoundingClientRect().width + gap),
      behavior: "smooth",
    });
  };

  return (
    <section className={style.section} aria-labelledby="product-audience-heading">
      <h2
        id="product-audience-heading"
        className={`is-serif is-serif-48 ${style.heading}`}
      >
        {productName}, for{" "}
        <em className={`is-serif-i ${style.headingAccent}`}>
          Every Kind of Business
        </em>
      </h2>

      <div
        ref={railRef}
        className={`${style.cardRail} ${
          publishedCategories.length < 3 ? style.centeredRail : ""
        } ${publishedCategories.length === 1 ? style.singleCardRail : ""}`}
      >
        {publishedCategories.map((category) => (
          <div key={category.id} className={style.cardItem}>
            <ProductAudienceCard
              title={getAudienceTitle(category)}
              description={category.description}
              ctaHref={category.href}
              icon={productIcon}
              iconAlt=""
              className={style.card}
            />
          </div>
        ))}
      </div>

      {publishedCategories.length > 1 && (
        <div className={style.navigation} aria-label="Sub-product navigation">
          <button
            type="button"
            className={style.navigationButton}
            onClick={() => scrollCards(-1)}
            aria-label="Show previous sub-product"
          >
            <Chevron direction="left" />
          </button>
          <button
            type="button"
            className={style.navigationButton}
            onClick={() => scrollCards(1)}
            aria-label="Show next sub-product"
          >
            <Chevron direction="right" />
          </button>
        </div>
      )}
    </section>
  );
}

function Chevron({ direction }) {
  const path = direction === "left" ? "M10 4L6 8L10 12" : "M6 4L10 8L6 12";

  return (
    <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d={path}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
