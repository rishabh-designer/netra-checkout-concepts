import React from "react";
import { Row, Col } from "react-bootstrap";
import Image from "next/image";

import InstantIcon from "@/component/v4/Icons/InstantIcon";
import TickerIcon from "@/component/v4/Icons/TickerIcon";
import { productClients } from "@/staticData/lp/productClients";

import style from "./style.module.css";

export default function LPProductBannerContent({
  title,
  cover,
  startingPrice,
  immediatePurchase,
  items,
  children,
}) {
  const topBlock = (
    <div className={style.topBlockPreSection}>
      <div className={style.topSection}>
        {immediatePurchase && (
          <div className={style.chip}>
            <i className={style.chipIcon} aria-hidden="true">
              <InstantIcon />
            </i>
            <span className={style.chipText}>Immediate Purchase</span>
          </div>
        )}
        <h1 className={`is-serif ${style.title}`}>{title}</h1>
      </div>
      {cover && startingPrice && (
        <div className={style.priceSection}>
          <p className={style.coverText}>Get ₹{cover} Cover</p>
          <p className={style.priceText}>Starting At ₹{startingPrice}/Year</p>
        </div>
      )}
    </div>
  );

  return (
    <Row className="g-4 g-xl-5 align-items-stretch px-lg-5 px-3">
      {/* Mobile top — hidden on desktop */}
      <div className="d-lg-none">{topBlock}</div>

      {/* ── Left: content ── */}
      <Col lg={7} className="order-2 order-lg-1 d-flex">
        <div className={style.contentWrap}>
          {/* Desktop top — hidden on mobile */}
          <div className="d-none d-lg-block">{topBlock}</div>

          <hr className={style.divider} />

          {items?.length > 0 && (
            <ul className={style.itemsList}>
              {items.map((item, i) => (
                <li key={i} className={style.item}>
                  <i className={style.itemIcon} aria-hidden="true">
                    <TickerIcon />
                  </i>
                  <span className={style.itemText}>{item.text}</span>
                </li>
              ))}
            </ul>
          )}

          {/* Trusted by 5000+ section */}
          <div className={style.trustedWrap}>
            <div className={style.trustedHeader}>
              <span className={style.trustedText}>Trusted by</span>
              <span className={style.trustedCount}>5000+</span>
              <span className={style.trustedText}>Businesses Across India</span>
            </div>
            <div className={style.clientGrid}>
              {productClients.map((client, i) => (
                <div key={client.id + i} className={style.clientCell}>
                  <Image
                    src={client.img}
                    width={client.width}
                    height={client.height}
                    alt={client.name}
                    loading="lazy"
                    quality={100}
                    className={style.clientImg}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </Col>

      {/* ── Right: form ── */}
      <Col
        lg={5}
        className="order-1 order-lg-2 d-flex justify-content-center justify-content-lg-start"
      >
        <div className={style.formWrap}>{children}</div>
      </Col>
    </Row>
  );
}
