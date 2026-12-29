import { useState } from "react";
import Image from "next/image";

import { Container, Row, Col } from "react-bootstrap";

import ScrollToButton from "@/component/v3/ScrollToButton";

import style from "./style.module.css";

export default function ProductUseCasesSection({ useCases, icon }) {
  const [selectedFAQ, setSelectedFAQ] = useState(Object.keys(useCases)[0]);

  return (
    <section className={style.sectionContainer}>
      <Container>
        <div className={style.sectionInner}>
          <Row className="gx-4 gx-xl-5 align-items-center">
            <Col lg={5}>
              <div className={style.useCaseCol}>
                <div>
                  <div className={style.useCaseTtl}>
                    <i>
                      <Image
                        src={icon}
                        width={32}
                        height={32}
                        alt={"ProductUseCasesSection"}
                        className={style.useCaseIcon}
                      />
                    </i>
                    <h3>Who’s this for?</h3>
                  </div>
                  <div className={style.btnGroup}>
                    {Object.keys(useCases).map((item, index) => (
                      <div
                        key={index}
                        onClick={() => setSelectedFAQ(item)}
                        className={`${style.btn} ${
                          selectedFAQ === item ? style.selected : ""
                        }`}
                      >
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
                <div className={style.useCaseCntnt}>
                  {/*<>
                    <h4>{selectedFAQ?.title}</h4>
                    <p className="d-none d-lg-block">{selectedFAQ?.description}</p>
                  </>*/}
                  <div className={`d-none d-lg-block ${style.useCaseBtn}`}>
                    <ScrollToButton
                      title="Get Quotes"
                      variant="secondary"
                      size="medium"
                      scrollTo="form"
                    />
                  </div>
                </div>
              </div>
            </Col>
            <Col lg={7}>
              <div className={style.useCaseMedia}>
                <Image
                  src={useCases[selectedFAQ]?.image}
                  width={692}
                  height={542}
                  alt={useCases[selectedFAQ]?.title}
                  className={style.useCaseImg}
                />
              </div>
              <div className={`d-lg-none ${style.useCaseCntnt}`}>
                <p>{useCases[selectedFAQ]?.description}</p>
                <div className={style.useCaseBtn}>
                  <ScrollToButton
                    title="Get Quotes"
                    variant="secondary"
                    size="medium"
                    scrollTo="form"
                  />
                </div>
              </div>
            </Col>
          </Row>
        </div>
      </Container>
    </section>
  );
}
