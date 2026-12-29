import React from "react";
import Image from "next/image";
import { Container } from "react-bootstrap";

import TickerIcon from "@/component/v4/Icons/TickerIcon";
import OrangePillDivider from "@/component/v4/OrangePillDivider";

import style from "./style.module.css";

export default function WhyNeedSection({ heading, content }) {
  const items = content ?? [];

  return (
    <section className={style.sectionContainer}>
        <div className={style.card}>

          {/* Title */}
          <h2 className={`is-serif ${style.title}`}>
            <em className={style.titleItalic}>Why Do You Need </em>
            {heading}
          </h2>

          <OrangePillDivider className={style.topDivider} />

          {/* Comparison table — row-wise */}
          <div className={style.tableWrap}>

            {/* Header row */}
            <div className={style.tableRow}>
              <div className={`${style.cell} ${style.colHdr} ${style.colHdrGrey}`}>
                <span className={style.colHdrText}>Use Case</span>
              </div>
              <div className={`${style.cell} ${style.colHdr} ${style.colHdrPurple}`}>
                <i className={`${style.colHdrIcon} ${style.iconPurple}`}><TickerIcon /></i>
                <span className={`${style.colHdrText} ${style.textPurple}`}>With Coverage</span>
              </div>
              <div className={`${style.cell} ${style.colHdr} ${style.colHdrRed}`}>
                <i className={`${style.colHdrIcon} ${style.iconRed}`}><TickerIcon /></i>
                <span className={`${style.colHdrText} ${style.textRed}`}>Without Coverage</span>
              </div>
            </div>

            {/* Data rows */}
            {items.map((item, i) => (
              <div key={i} className={style.tableRow}>
                <div className={`${style.cell} ${style.useCaseCell}`}>
                  <div className={style.iconBox}>
                    <Image
                      src={item.img}
                      width={18}
                      height={18}
                      alt={item.title}
                      loading="lazy"
                    />
                  </div>
                  <span className={style.itemText}>{item.title}</span>
                </div>
                <div className={`${style.cell} ${style.withCell}`}>
                  <span className={`${style.itemText} ${style.textPurple}`}>{item.withCoverage}</span>
                </div>
                <div className={`${style.cell} ${style.withoutCell}`}>
                  <span className={`${style.itemText} ${style.textRed}`}>{item.withoutCoverage}</span>
                </div>
              </div>
            ))}

          </div>
        </div>
    </section>
  );
}
