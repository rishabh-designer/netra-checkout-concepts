import React from "react";

import { Modal } from "react-bootstrap";

import ReviewConfirmForm from "@/component/v3/PaymentElements/ReviewConfirmForm";

import style from "./style.module.css";

export default function ReviewConfirmModal(props) {
  const {
    enableMixpanelTracking = false,
    handleClose,
    handleSubmit,
    is_mobile_verify,
    isLoginUser,
    quoteUuid = "",
    show,
  } = props;

  return (
    <Modal show={show} centered className={style.rvwCnfrmMdlOuter}>
      <Modal.Body className={style.rvwCnfrmMdlBody}>
        <ReviewConfirmForm
          is_mobile_verify={is_mobile_verify}
          onClick={handleClose}
          handleSubmit={handleSubmit}
          isLoginUser={isLoginUser}
          enableMixpanelTracking={enableMixpanelTracking}
          quoteUuid={quoteUuid}
        />
      </Modal.Body>
    </Modal>
  );
}
