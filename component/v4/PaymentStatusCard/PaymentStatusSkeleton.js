import React from "react";
import { Skeleton } from "@mui/material";
import PaymentDefaultBg from "@/component/v4/Icons/PaymentDefaultBg";
import PaymentPendingBgMobile from "@/component/v4/Icons/PaymentPendingBgMobile";
import style from "./style.module.css";

export default function PaymentStatusSkeleton() {
  return (
    <div className={`${style.pStatusCard}`} style={{ border: "none", background: "transparent", overflow: "visible" }}>
      {/* Desktop SVG */}
      <div className={`${style.pStatusBgSvg} d-none d-md-block`}>
        <PaymentDefaultBg />
      </div>
      {/* Mobile SVG — same notched-pill shape as success/failed states */}
      <div className={`${style.pStatusBgSvg} ${style.pStatusBgSvgMobile} d-md-none`}>
        <PaymentPendingBgMobile />
      </div>
      <div className={style.pStatusRow}>

        {/* ── Left section ── */}
        <div className={style.pStatusLeft}>
          {/* Badge */}
          <div className={style.pStatusBadge}>
            <Skeleton
              width={120}
              height={120}
              variant="circular"
              style={{ borderRadius: "50%" }}
            />
          </div>

          {/* Greeting */}
          <div className={style.pStatusGreeting}>
            <Skeleton
              width={480}
              height={27}
              variant="rounded"
              style={{ maxWidth: "100%", borderRadius: "8px" }}
            />
          </div>

          {/* Policy grid — 4 items */}
          <div className={style.pStatusGrid}>
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className={style.pStatusGridItem}>
                <Skeleton
                  width={90}
                  height={14}
                  variant="rounded"
                  style={{ maxWidth: "100%", borderRadius: "6px" }}
                />
                <Skeleton
                  width={110}
                  height={20}
                  variant="rounded"
                  style={{ maxWidth: "100%", borderRadius: "8px" }}
                />
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className={style.pStatusCtasRow}>
            <Skeleton
              width={200}
              height={48}
              variant="rounded"
              style={{ maxWidth: "100%", borderRadius: "12px" }}
            />
          </div>
        </div>

        {/* ── Vertical divider ── */}
        <div className={style.pStatusDivider}></div>

        {/* ── Right section ── */}
        <div className={style.pStatusRight}>
          {/* Product */}
          <div className={style.pStatusProduct}>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <Skeleton
                width={100}
                height={14}
                variant="rounded"
                style={{ maxWidth: "100%", borderRadius: "6px" }}
              />
              <Skeleton
                width={220}
                height={20}
                variant="rounded"
                style={{ maxWidth: "100%", borderRadius: "8px" }}
              />
            </div>
            <Skeleton
              width={80}
              height={80}
              variant="rounded"
              style={{ borderRadius: "12px", flexShrink: 0 }}
            />
          </div>

          {/* Amount + date */}
          <div className={style.pStatusAmount}>
            <Skeleton
              width={160}
              height={48}
              variant="rounded"
              style={{ maxWidth: "100%", borderRadius: "8px" }}
            />
            <Skeleton
              width={260}
              height={16}
              variant="rounded"
              style={{ maxWidth: "100%", borderRadius: "6px" }}
            />
          </div>

          {/* Divider */}
          <hr className={style.pStatusHRule} />

          {/* Insurer */}
          <div className={style.pStatusInsurer}>
            <Skeleton
              width={130}
              height={14}
              variant="rounded"
              style={{ maxWidth: "100%", borderRadius: "6px" }}
            />
            <Skeleton
              width={200}
              height={20}
              variant="rounded"
              style={{ maxWidth: "100%", borderRadius: "8px" }}
            />
            <Skeleton
              width={110}
              height={40}
              variant="rounded"
              style={{ maxWidth: "100%", borderRadius: "8px" }}
            />
          </div>
        </div>

      </div>
    </div>
  );
}
