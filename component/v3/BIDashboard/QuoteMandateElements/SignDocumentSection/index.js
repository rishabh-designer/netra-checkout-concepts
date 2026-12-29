import React, { useState } from "react";

import { Col, Container, Row } from "react-bootstrap";

import StepsCard from "@/component/v3/PaymentElements/StepsCard";
import SignDocumentCard from "../SignDocumentCard";
import PaymentTalkExpertCard from "@/component/v4/PaymentTalkExpertCard";

import ReviewPolicyIcon from "@/component/v3/Icons/ReviewPolicyIcon";
import SecureDocumentationIcon from "@/component/v3/Icons/SecureDocumentationIcon";
import TrainEmployeesIcon from "@/component/v3/Icons/TrainEmployeesIcon";
import RegularReviewsIcon from "@/component/v3/Icons/RegularReviewsIcon";

import style from "./style.module.css";
import { SINGED_DOCUMENT_TYPE } from "@/utils";

export default function SignDocumentSection(props) {
  const { documentType } = props;
  const currentStep = "Sign " + documentType;
  const steps = [
    { page_title: "Purchase", key: "Purchase" },
    { page_title: "Sign Quote", key: "Sign " + SINGED_DOCUMENT_TYPE.QUOTE },
    {
      page_title: "Sign Mandate Letter",
      key: "Sign " + SINGED_DOCUMENT_TYPE.MANDATE_LETTER,
    },
  ];

  return (
    <section className={style.signDocumentBlock}>
      <Container>
        <Row className="g-4">
          <Col lg={6} xl={7}>
            <StepsCard steps={steps} activeStep={currentStep} />
          </Col>
        </Row>
        <hr className="mt-4 mb-0"></hr>
        <Row className="g-4">
          <Col lg={6} xl={7}>
            <SignDocumentCard documentType={documentType} />
          </Col>
          <Col lg={1} xl={1} className="d-none d-lg-flex"></Col>
          <Col lg={5} xl={4}>
            <div className={`mt-lg-4 ${style.signDcmntCntntCol}`}>
              {documentType === SINGED_DOCUMENT_TYPE.QUOTE ? (
                <div className={style.signDcmntCntntItem}>
                  <h4 className="font20-b text-secondary">
                    Best practices for your Company
                  </h4>
                  <ul>
                    <li className="font16-m text-black-regular">
                      <i>
                        <ReviewPolicyIcon />
                      </i>{" "}
                      <span>
                        <b>Review Your Policy Details:</b> Go through all the
                        terms, conditions & exclusions so you know exactly what
                        is covered.
                      </span>
                    </li>
                    <li className="font16-m text-black-regular">
                      <i>
                        <SecureDocumentationIcon />
                      </i>{" "}
                      <span>
                        <b>Secure Your Documents:</b> Keep digital & physical
                        copies of your policy documents safe & easily
                        accessible.
                      </span>
                    </li>
                    <li className="font16-m text-black-regular">
                      <i>
                        <TrainEmployeesIcon />
                      </i>{" "}
                      <span>
                        <b>Report Claims Immediately:</b> Notify your BimaKavach
                        Relationship Manager as soon as an incident occurs. This
                        will help avoid delays in settlement.
                      </span>
                    </li>
                    <li className="font16-m text-black-regular">
                      <i>
                        <RegularReviewsIcon />
                      </i>{" "}
                      <span>
                        <b>Keep Your Details Updated:</b> Inform us if there are
                        any changes in your contact information, business
                        operations, or insured assets.
                      </span>
                    </li>
                  </ul>
                </div>
              ) : (
                <>
                  <div className={style.signDcmntCntntItem}>
                    <h4 className="font20-b text-secondary">
                      What Is a Mandate Letter?
                    </h4>
                    <p className="font16-m text-black-regular">
                      The mandate letter officially allows BimaKavach to manage
                      your policy with the insurance company.
                    </p>
                  </div>
                  <div className={style.signDcmntCntntItem}>
                    <h4 className="font20-b text-secondary">
                      Why Is a Mandate Letter Important?
                    </h4>
                    <p className="font16-m text-black-regular">
                      The letter lets BimaKavach officially manage your
                      insurance paperwork & claims processing, so that you can
                      focus only on your business.
                    </p>
                  </div>
                </>
              )}
            </div>
            <div className="mt-3">
              <PaymentTalkExpertCard />
            </div>
          </Col>
        </Row>
      </Container>
    </section>
  );
}
