import React, { useContext, useEffect, useRef } from "react";
import { Modal } from "react-bootstrap";

import L2QuestionForm from "@/component/L2QuestionForm";
import CrossIcon from "@/component/v4/Icons/CrossIcon";
import StateContext from "@/StateContext";
import { trackL2QuestionsViewed } from "@/utils/analytics/mixpanel";

import style from "./style.module.css";

export default function L2QuestionModal(props) {
  const {
    enableMixpanelTracking = false,
    handleClose,
    show,
    onImmediatePurchaseSubmit,
  } = props;
  const { currentProduct, selectedInsurer } = useContext(StateContext);
  const viewedTracked = useRef(false);

  useEffect(() => {
    if (!show) {
      viewedTracked.current = false;
      return;
    }

    if (!enableMixpanelTracking || viewedTracked.current) return;

    trackL2QuestionsViewed({
      product: currentProduct,
      insurer: selectedInsurer,
    });
    viewedTracked.current = true;
  }, [currentProduct, enableMixpanelTracking, selectedInsurer, show]);

  return (
    <Modal
      show={show}
      onHide={handleClose}
      centered
      className={style.l2Modal}
      dialogClassName={style.l2ModalDialog}
      contentClassName={style.l2ModalContent}
    >
      <Modal.Header className={style.l2ModalHeader}>
        <span className={style.l2ModalTitle}>Just a Few More Details</span>
        <button
          type="button"
          className={style.l2ModalClose}
          onClick={handleClose}
        >
          <CrossIcon />
        </button>
      </Modal.Header>
      <Modal.Body className={style.l2ModalBody}>
        <L2QuestionForm
          editL2Question={true}
          formCardClass={style.formCard}
          formBodyClass={style.formBody}
          formButtonClass={style.formBtns}
          closeModal={handleClose}
          onImmediatePurchaseSubmit={onImmediatePurchaseSubmit}
          enableMixpanelTracking={enableMixpanelTracking}
        />
      </Modal.Body>
    </Modal>
  );
}
