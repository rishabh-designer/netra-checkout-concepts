import React from "react";

import { Modal } from "react-bootstrap";

import EmptyCard from "@/component/v3/BIDashboard/DashboardElements/EmptyCard";

import CloseIcon from "@/component/v3/Icons/CloseIcon";

import style from "./style.module.css";

export default function EmptyCardModal(props) {
  const { title, show, handleClose } = props;

  return (
    <Modal
      show={show}
      centered
      className={style.emptyMdlOuter}
    >
      <Modal.Body className={style.emptyMdlBody}>
        <span
          onClick={handleClose}
          className={style.emptyMdlCloseBtn}
        >
          <CloseIcon />
        </span>
        <div className={style.emptyMdlInfo}>
          <EmptyCard
            imageSize="small"
          />
        </div>
      </Modal.Body>
    </Modal>
  );
}
