import React from "react";

import { Container } from "react-bootstrap";

import SectionHeading from "@/component/v4/SectionHeading";
import FaqProduct from "@/component/v4/LandingPageElements/ProductFaqSection/FaqProduct";
import FaqJsonLd from "@/component/v4/FaqJsonLd";

import style from "./style.module.css";

export default function ProductFaqSection({ faqProduct }) {
  return (
    <>
      <FaqJsonLd faqProduct={faqProduct} />
      <section className={style.sectionContainer}>
        <Container>
          <SectionHeading
            heading="Common Questions <em><i>Answered</i></em>"
            fontWeight="normal"
            customClass="fade-in"
          />
          <div className={style.lpFaqCntnt}>
            <FaqProduct
              faqProduct={faqProduct}
            />
          </div>
        </Container>
      </section>
    </>
  );
}
