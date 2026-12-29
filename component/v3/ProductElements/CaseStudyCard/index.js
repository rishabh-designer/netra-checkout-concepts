import React, { useState } from "react";
import Image from "next/image";

import { Row, Col } from "react-bootstrap";

import ButtonItem from "@/component/v3/Button";
import CaseStudyModal from "@/component/v3/Modal/CaseStudyModal";

import LocationIcon from "@/component/v3/Icons/LocationIcon";

import style from "./style.module.css";

export default function CaseStudyCard({
  imgSrc,
  category,
  location,
  case_study_details_id,
  description,
}) {
  const [showCaseStudy, setShowCaseStudy] = useState(false);

  const handleCloseCaseStudy = () => setShowCaseStudy(false);
  const handleShowCaseStudy = () => setShowCaseStudy(true);
  return (
    <>
      <div className={style.caseCol}>
        <Row className="g-3">
          <Col lg={6}>
            <div className={style.caseMedia}>
              <Image
                src={imgSrc}
                width={590}
                height={511}
                alt={category}
                className={style.caseImg}
              />
              <div className={style.caseInfo}>
                <span>
                  <i>
                    <LocationIcon />
                  </i>
                  {location}
                </span>
              </div>
            </div>
          </Col>
          <Col lg={6}>
            <div className={style.caseCntnt}>
              <div dangerouslySetInnerHTML={{ __html: description }}></div>
              <div className={style.caseList}>
                <div className={style.caseBtns}>
                  <ButtonItem
                    title="Send to Mail"
                    variante="orange"
                    size="medium"
                    onClick={handleShowCaseStudy}
                  />
                </div>
              </div>
            </div>
          </Col>
        </Row>
      </div>
      <CaseStudyModal
        show={showCaseStudy}
        case_study_details_id={case_study_details_id}
        handleClose={handleCloseCaseStudy}
      />
    </>
  );
}
