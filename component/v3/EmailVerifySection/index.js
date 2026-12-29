import React from "react";

import { Container, Row, Col } from "react-bootstrap";

import EmailVerifyForm from "@/component/v3/EmailVerifyForm";

import style from "./style.module.css";

export default function EmailVerifySection() {
  return (
    <>
      <section className={style.emailVerifyBlock}>
        <Container>
          <Row className="justify-content-center">
            <Col sm="auto">
              <EmailVerifyForm />
            </Col>
          </Row>
        </Container>
      </section>
    </>
  );
}
