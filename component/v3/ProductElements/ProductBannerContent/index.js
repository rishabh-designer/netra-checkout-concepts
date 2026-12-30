import React from 'react';
import { Row, Col } from 'react-bootstrap';

import Breadcrumbs from '@/component/v3/Breadcrumbs';
import ProductBannerClientSlider from '@/component/v3/ProductElements/ProductBannerClientSlider';
import InstantIcon from '@/component/v4/Icons/InstantIcon';

import style from './style.module.css';

/** The trust stats every product hero shows. */
export const PRODUCT_TRUST_STATS = [
  { value: "5,000", label: "Companies Covered" },
  { value: "80%", label: "Claims Settled in 40 Days" },
  { value: "98%", label: "Client Retention" },
];

function StatDivider() {
  return (
    <img
      src="/images/v3/stat-divider.svg"
      width={20}
      height={8}
      alt=""
      aria-hidden="true"
      className={style.statDivider}
    />
  );
}

/** The hero's breadcrumbs: the page's own, else Home › the product. */
export function productBreadcrumbs(title, breadcrumbs) {
  return breadcrumbs?.length
    ? breadcrumbs
    : [
        { label: 'Home', href: '/' },
        { label: title },
      ];
}

export default function ProductBannerContent({
  icon,
  title,
  description,
  cover,
  startingPrice,
  immediatePurchase,
  breadcrumbs,
  children,
}) {
  const breadcrumbItems = productBreadcrumbs(title, breadcrumbs);

  return (
    <Row className="g-4 g-xl-5 align-items-start">
      {/* ── Left: content ── */}
      <Col lg={7} className="order-2 order-lg-1">
        <div className={style.contentWrap}>

          {/* Breadcrumb — desktop only */}
          <div className={`d-none d-lg-flex ${style.breadcrumbRow}`}>
            <Breadcrumbs breadcrumbs={breadcrumbItems} />
          </div>

          {/* Top block: chip + title + price */}
          <div className={style.topBlock}>
            <div className={style.productInfo}>
              {immediatePurchase && (
                <div className={style.productChip}>
                  <i className={style.chipIcon} aria-hidden="true">
                    <InstantIcon />
                  </i>
                  <span className={style.chipText}>Immediate Purchase</span>
                </div>
              )}
              <h1 className={`is-serif ${style.productTitle}`}>{title}</h1>
              {description && (
                <p className={style.productDescription}>{description}</p>
              )}
            </div>

            <hr className={style.divider} />

            {cover && startingPrice && (
              <div className={style.priceSection}>
                <p className={style.coverText}>Get ₹{cover} Cover</p>
                <p className={style.priceText}>Starting At ₹{startingPrice}/Year</p>
              </div>
            )}
          </div>

          {/* Stats + Insurer card */}
          <div className={style.statsCard}>
            {/* Blob SVG background */}
            <img
              src="/images/v3/stats-card-bg.svg"
              className={style.statsCardBg}
              aria-hidden="true"
              fetchpriority="high"
              alt=""
            />

            {/* Content sits above SVG */}
            <div className={style.statsCardContent}>
              {/* Stats row */}
              <div className={style.statsRow}>
                {PRODUCT_TRUST_STATS.map((stat, i) => (
                  <React.Fragment key={stat.label}>
                    {i > 0 && <StatDivider />}
                    <div className={style.statItem}>
                      <span className={style.statValue}>{stat.value}</span>
                      <span className={style.statLabel}>{stat.label}</span>
                    </div>
                  </React.Fragment>
                ))}
              </div>

              {/* Policy Provided By */}
              <div className={style.insurerRow}>
                <p className={style.insurerLabel}>Policy Provided By</p>
                <ProductBannerClientSlider />
              </div>
            </div>
          </div>

        </div>
      </Col>

      {/* ── Right: form ── */}
      <Col lg={5} className="order-1 order-lg-2">
        {/* Mobile product header */}
        <div className={`d-lg-none ${style.mobileHeader}`}>
          <div className={style.mobileBreadcrumb}>
            <Breadcrumbs breadcrumbs={breadcrumbItems} />
          </div>
          {immediatePurchase && (
            <div className={style.productChip}>
              <i className={style.chipIcon} aria-hidden="true">
                <InstantIcon />
              </i>
              <span className={style.chipText}>Immediate Purchase</span>
            </div>
          )}
          <h1 className={`is-serif ${style.productTitle}`}>{title}</h1>
          {description && (
            <p className={style.productDescription}>{description}</p>
          )}
          {cover && startingPrice && (
            <div className={style.mobilePriceRow}>
              <span className={style.coverText}>Get ₹{cover} Cover</span>
              <span className={style.priceText}>Starting At ₹{startingPrice}/Year</span>
            </div>
          )}
        </div>

        <div className={style.formWrap}>
          {children}
        </div>
      </Col>
    </Row>
  );
}
