import React from "react";

import { Modal } from "react-bootstrap";

import style from "./style.module.css";
import L1QuestionForm from "@/component/L1QuestionForm";
import ProductBannerForm from "@/component/v3/ProductElements/ProductBannerForm";

export default function PendingL1QuestionModal(props) {
  const {
    enableMixpanelTracking = false,
    show,
    handleClose,
    showL1Question,
    setShowL1Question,
    showBadge,
    showPaperBadge,
    isEmailFieldHide,
    isEmailOptional,
    heading,
    disableRedirect,
    onEmptyQuoteSelection,
  } = props;
  return (
    <Modal show={show} centered className={style.rvwCnfrmMdlOuter}>
      <Modal.Body className={style.rvwCnfrmMdlBody}>
        {showL1Question === undefined ? (
          <L1QuestionForm
            enableMixpanelTracking={enableMixpanelTracking}
            handleClose={handleClose}
            trackBusinessDetailsVisit={false}
            onEmptyQuoteSelection={onEmptyQuoteSelection}
          />
        ) : showL1Question ? (
          <L1QuestionForm
            enableMixpanelTracking={enableMixpanelTracking}
            handleClose={handleClose}
            setShowL1Question={setShowL1Question}
            showBadge={showBadge}
            showPaperBadge={showPaperBadge}
            disableRedirect={disableRedirect}
            trackBusinessDetailsVisit={false}
            onEmptyQuoteSelection={onEmptyQuoteSelection}
          />
        ) : (
          <ProductBannerForm
            setShowL1Question={setShowL1Question}
            showBadge={showBadge}
            showPaperBadge={showPaperBadge}
            isEmailFieldHide={isEmailFieldHide}
            isEmailOptional={isEmailOptional}
            heading={heading}
            handleClose={handleClose}
            disableRedirect={disableRedirect}
            onEmptyQuoteSelection={onEmptyQuoteSelection}
          />
        )}
      </Modal.Body>
    </Modal>
  );
}
