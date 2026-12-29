import React from "react";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import { Row, Col } from "react-bootstrap";

import SectionHeading from "@/component/v3/SectionHeader";
import ScrollToButton from "@/component/v3/ScrollToButton";

import style from "./style.module.css";

export default function WhyDoCard({ heading, imageSrc, items }) {
  return (
    <>
      <Row className="g-4 g-xl-5 align-items-center">
        <Col lg="auto">
          <SectionHeading
            heading={heading}
            size="medium"
            variant="black"
            align="center"
            customClass="d-md-none mb-4"
          />
          <div className={style.whyDoMedia}>
            <Image
              src={`https://${NEXT_IMAGE_BASE_URL}/v3/ProductImages/whyDoImage.webp`}
              width={508}
              height={768}
              alt={heading}
              loading="lazy"
              className={style.whyDoImg}
            />
          </div>
        </Col>
        <Col lg>
          <div className={`ps-xl-4 ${style.whyDoCntnt}`}>
            <SectionHeading
              heading={heading}
              size="medium"
              variant="black"
              align="left"
              customClass="d-none d-md-block"
            />
            <div className={style.whyDoList}>
              {items.map((item, index) => (
                <div className={style.whyDoCol} key={index}>
                  <div>
                    <i>{item.icon}</i>
                    <h4>{item.title}</h4>
                  </div>
                  <p>{item.description}</p>
                </div>
              ))}
            </div>
            <div className={style.whyDoBtn}>
              <ScrollToButton
                title="Get Quotes"
                size="medium"
                scrollTo="form"
              />
            </div>
          </div>
        </Col>
      </Row>
    </>
  );
}