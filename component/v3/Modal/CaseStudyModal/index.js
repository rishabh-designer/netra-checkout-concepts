import React from "react";

import { Modal } from "react-bootstrap";

import CaseStudyForm from "@/component/v3/CaseStudyForm";

import style from "./style.module.css";

export default function CaseStudyModal(props) {
  const { show, handleClose, case_study_details_id } = props;
  return (
    <Modal
      show={show}
      onHide={handleClose}
      centered
      className={style.cnsltnMdlOuter}
    >
      <Modal.Body className={style.cnsltnMdlBody}>
        <CaseStudyForm
          handleClose={handleClose}
          case_study_details_id={case_study_details_id}
        />
      </Modal.Body>
    </Modal>
  );
}
