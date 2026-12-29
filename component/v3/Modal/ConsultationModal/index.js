import React from "react";

import { Modal } from "react-bootstrap";

import ProductBannerForm from "@/component/v3/ProductElements/ProductBannerForm";

import style from "./style.module.css";

export default function ConsultationModal(props) {
  const { show, handleClose } = props;
  return (
    <Modal
      show={show}
      onHide={handleClose}
      centered
      className={style.cnsltnMdlOuter}
    >
      <Modal.Body className={style.cnsltnMdlBody}>
        <ProductBannerForm
          cross={true}
          onClick={handleClose}
          heading={`Book your Consultation Call<br><span>Get the best Bima Expert</span>`}
        />
      </Modal.Body>
    </Modal>
  );
}
