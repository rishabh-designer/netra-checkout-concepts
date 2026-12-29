import React from "react";
import Image from "next/image";

import { Container } from "react-bootstrap";

import { bkInsurers } from "@/staticData/v3/insurers";

import SectionHeading from "@/component/v4/SectionHeading";

import style from "./style.module.css";

export default function TopInsurerSection() {
  return (
    <section className={style.sectionContainer}>
      <Container>
        <SectionHeading
          heading="Partnered With <em><i>25+ Top Insurers</i></em>"
          fontWeight="normal"
          customClass="fade-in"
        />
      </Container>
      <div className={`fade-in ${style.adInsurerMarqueeWrapper}`}>
        <div className="marquee speed50">
          <div className="marqueeContent">
            {[...bkInsurers, ...bkInsurers].map((item, idx) => (
              <div key={`${item.id}-${idx}`} className={style.adInsurerMarqueeItem}>
                <Image
                  src={item.img}
                  width={item.width}
                  height={item.height}
                  alt={item.alt}
                  loading="lazy"
                  fetchPriority="low"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
