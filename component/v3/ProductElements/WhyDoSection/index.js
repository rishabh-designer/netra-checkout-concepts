import React from "react";

import { Container } from "react-bootstrap";

import WhyDoCard from "@/component/v3/ProductElements/WhyDoCard"

import style from "./style.module.css";

export default function WhyDoSection({ heading, image, list }) {
  return (
    <section className={style.whyDoBlock}>
      <Container>
        <div className={style.whyDoInner}>
          <WhyDoCard heading={heading} imageSrc={image} items={list} />
        </div>
      </Container>
    </section>
  );
}

