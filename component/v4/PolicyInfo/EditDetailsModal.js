import React from "react";
import { Modal } from "react-bootstrap";

import L1QuestionForm from "@/component/L1QuestionForm";
import CrossIcon from "@/component/v4/Icons/CrossIcon";

import style from "./style.module.css";

/** Prefilled L1 question form that re-quotes on save. onClose(url) gets the new Quotes URL after a save. */
export default function EditDetailsModal({ show, onClose }) {
  return (
    <Modal
      show={show}
      onHide={() => onClose()}
      centered
      className={style.l1Modal}
      dialogClassName={style.l1ModalDialog}
      contentClassName={style.l1ModalContent}
    >
      <Modal.Header className={style.l1ModalHeader}>
        <span className={style.l1ModalTitle}>Edit Details</span>
        <button
          type="button"
          className={style.l1ModalClose}
          onClick={() => onClose()}
        >
          <CrossIcon />
        </button>
      </Modal.Header>
      <Modal.Body className={style.l1ModalBody}>
        {show && (
          <L1QuestionForm
            editL1Question={true}
            formCardClass={style.l1FormCard}
            formBodyClass={style.l1FormBody}
            formButtonClass={style.l1FormBtns}
            handleClose={onClose}
            isSectionWise={false}
          />
        )}
      </Modal.Body>
    </Modal>
  );
}
