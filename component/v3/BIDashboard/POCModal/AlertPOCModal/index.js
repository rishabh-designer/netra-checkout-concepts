import React from "react";

import { Modal } from "react-bootstrap";

import AddPOCShiled from "@/component/v3/BIDashboard/POCModal/POCModalElements/AddPOCShiled";

import CloseIcon from "@/component/v3/Icons/CloseIcon";

import style from "./style.module.css";

export default function AlertPOCModal(props) {
  const { title, show, handleClose } = props;

  return (
    <Modal
      show={show}
      centered
      className={style.alertPOCMdlOuter}
    >
      <Modal.Body className={style.alertPOCMdlBody}>
        <span
          onClick={handleClose}
          className={style.alertPOCMdlCloseBtn}
        >
          <CloseIcon />
        </span>
        <div className={style.alertPOCMdlInfo}>
          <AddPOCShiled />
          <h4>{title}</h4>
        </div>
      </Modal.Body>
    </Modal>
  );
}
